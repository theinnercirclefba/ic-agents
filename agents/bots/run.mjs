// Bots agent, v1. READ-ONLY. No LLM. Implements "silence is a failure" for the lead bots.
// For each lead/monitor channel it reads recent messages and learns that channel's OWN normal rhythm
// (median gap between posts), then flags it as silent when the quiet spell is far longer than normal.
// Output: shared vault note (channel names + counts, no member data), Dev-TIC ping only for NEW silences.
// Env: DISCORD_BOT_TOKEN, OUT_DIR, STATE_DIR
import fs from 'node:fs'; import path from 'node:path';

const OUT = process.env.OUT_DIR || './out', STATE = process.env.STATE_DIR || './.state';
const TOKEN = process.env.DISCORD_BOT_TOKEN; if (!TOKEN) { console.error('DISCORD_BOT_TOKEN missing'); process.exit(1); }
const DEV_TIC = '1516535003196952656';
const today = new Date().toISOString().slice(0, 10);
const NOW = Date.now(), H = 3600e3;

const LANES = {
  'A2A': [['a2a-leads', '1243706993118679070'], ['a2a-keepa', '1469346320572612815'], ['a2a-business', '1469346608381427783'], ['a2a-in-house', '1519419419552514232'], ['a2a-prime', '1518594509154553996'], ['eu-2-uk-a2a', '1526869142093955225'], ['in-house-fbm', '1532699589562470474'], ['hot-uk-monitor', '1469359262781145311']],
  'OA': [['oa-leads', '1529857075054903377'], ['circle-source', '1194335012280074370'], ['hot-uk-deals-matched', '1528719753462677504'], ['oa-ean-matched', '1526568664348753961'], ['oa-title-matched', '1526568752597041283'], ['fba-deals', '1268867629238456391']],
  'RA': [['stock-checker', '1469754613283422474'], ['tesco', '1233116509295874171'], ['boots', '1233116593001730138'], ['superdrug', '1233116615600509000'], ['sainsburys', '1233116567827382272'], ['asda', '1544967605675360268'], ['savers', '1258797868777607270'], ['smyths', '1258797674417754202'], ['bm', '1233116684064264434'], ['home-bargains', '1233116711570505809'], ['costco', '1319086915374288918'], ['game', '1258797398650654730'], ['currys', '1258797512953823322'], ['poundland', '1532396988685877279'], ['lidl', '1532422892732678315'], ['heron-foods', '1532422894242500749'], ['retail-arb-leads', '1541124486378823890']],
  'Price drops': [['drops-that-land', '1549415723284168896'], ['pd-home-bargains', '1541461638190993458'], ['pd-b-and-m', '1541461640828944384'], ['pd-boots', '1541461647237849211'], ['pd-argos', '1541461650274648185'], ['pd-currys', '1541461652929642557'], ['pd-john-lewis', '1541461656494932009'], ['pd-costco', '1541478566259069098'], ['pd-game', '1549302168497160202'], ['pd-savers', '1542108138214264852'], ['pd-smyths', '1542083582258970684'], ['pd-sports-direct', '1543869031646240771'], ['pd-lookfantastic', '1543869036276744192'], ['pd-studio', '1543892483413381151'], ['pd-lloyds', '1543898640735801404'], ['pd-the-entertainer', '1543909655347200040'], ['pd-justmylook', '1549089403568267264'], ['pd-sainsburys', '1551574670770184273'], ['pd-tesco', '1560296449202454598']],
  'Restock': [['private-restock-monitor', '1328945422064025731']],
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function recent(id) {
  for (let a = 0; a < 3; a++) {
    const r = await fetch(`https://discord.com/api/v10/channels/${id}/messages?limit=100`, { headers: { Authorization: 'Bot ' + TOKEN }, signal: AbortSignal.timeout(25000) });
    if (r.status === 429) { await sleep(((await r.json()).retry_after || 1) * 1000 + 200); continue; }
    if (r.status === 403 || r.status === 404) return { err: r.status };
    if (!r.ok) return { err: r.status };
    return { msgs: (await r.json()).map(m => Date.parse(m.timestamp)).sort((x, y) => y - x) };
  }
  return { err: 429 };
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

let prev = {}; try { prev = JSON.parse(fs.readFileSync(path.join(STATE, 'bots.json'), 'utf8')); } catch {}
const results = [], silentNow = [];
for (const [lane, chans] of Object.entries(LANES)) {
  for (const [name, id] of chans) {
    const r = await recent(id); await sleep(250);
    if (r.err) { results.push({ lane, name, status: 'noaccess', note: `HTTP ${r.err}` }); continue; }
    const t = r.msgs;
    if (!t.length) { results.push({ lane, name, status: 'empty' }); continue; }
    const ageH = (NOW - t[0]) / H;
    const c24 = t.filter(x => NOW - x < 24 * H).length;
    const c7d = t.filter(x => NOW - x < 7 * 24 * H).length;
    const gaps = t.slice(0, -1).map((x, i) => (x - t[i + 1]) / H).filter(g => g > 0);
    const med = median(gaps);
    const history = (NOW - t[t.length - 1]) / H;               // how far back the 100 messages reach
    if (ageH > 14 * 24) { results.push({ lane, name, status: 'dormant', ageH, c24, c7d }); continue; }
    const p90 = [...gaps].sort((x, y) => x - y)[Math.floor(gaps.length * 0.9)] || med;   // burst-to-burst gap for bursty bots
    const minH = lane === 'Price drops' ? 26 : 12;                // daily scrapers: allow a full day plus slack
    const limit = Math.max(minH, p90 * 2.5, med * 6);             // adaptive to the channel's own rhythm
    const sparse = t.length < 8;                                   // too few posts to learn a rhythm: only flag after 7 quiet days
    const silent = sparse ? ageH > 7 * 24 : (ageH > limit && history > 24);
    results.push({ lane, name, status: silent ? 'SILENT' : 'ok', ageH, c24, c7d, med, limit });
    if (silent) silentNow.push(`${lane}/${name}`);
  }
}

const EXPECTED_QUIET = new Set(JSON.parse(fs.existsSync(new URL('./expected-quiet.json', import.meta.url)) ? fs.readFileSync(new URL('./expected-quiet.json', import.meta.url), 'utf8') : '[]'));
const baseline = !prev.silent;                                    // first ever run: record, do not alarm
const prevSilent = new Set(prev.silent || []);
for (let i = silentNow.length - 1; i >= 0; i--) if (EXPECTED_QUIET.has(silentNow[i])) silentNow.splice(i, 1);
const newlySilent = baseline ? [] : silentNow.filter(x => !prevSilent.has(x));
const recovered = [...prevSilent].filter(x => !silentNow.includes(x));
const alerts = [];
if (newlySilent.length) alerts.push(`Gone quiet: ${newlySilent.join(', ')}`);
for (const [lane] of Object.entries(LANES)) {
  const rs = results.filter(x => x.lane === lane && x.status !== 'noaccess');
  const active = rs.filter(x => ['ok', 'SILENT'].includes(x.status));
  if (active.length >= 3 && active.every(x => x.status === 'SILENT')) alerts.push(`WHOLE LANE QUIET: ${lane} (${active.length} channels)`);
}
const noaccess = results.filter(x => x.status === 'noaccess');

// ---- Bot self-reports: the latest summary line each lead engine wrote to its own logs (read-only, via Fly) ----
// Explains "quiet": candidates seen -> rejected by which filter -> would post. No worker change needed.
async function selfReports() {
  const ft = process.env.FLY_API_TOKEN; if (!ft) return '\n## What the bots say (Fly logs)\n- FLY_API_TOKEN not set - skipped.\n';
  const TAGS = [['own-dip', /\[own-dip\] feed /], ['own-dip rejects', /\[own-dip\] prefilter rejects/], ['oa-title-drain', /\[oa-title-drain\] tick done/], ['pool-sweep', /\[pool-sweep\] checked/], ['biz-wide', /\[biz-wide\] status/], ['keepa tokens', /\[keepa-accounts\]/]];
  const grab = async (app, minutesBack, maxPages) => {
    let tok = String(BigInt(NOW - minutesBack * 60e3) * 1000000n), rows = [];
    for (let i = 0; i < maxPages; i++) {
      const r = await fetch(`https://api.fly.io/api/v1/apps/${app}/logs?next_token=${tok}`, { headers: { Authorization: ft }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error(`Fly logs ${app} HTTP ${r.status}`);
      const j = await r.json(); const d = (j.data || []).map(x => x.attributes); if (!d.length) break;
      rows.push(...d); tok = j.meta?.next_token; if (!tok) break;
    }
    return rows;
  };
  let out = '\n## What the bots say (latest self-reports from Fly logs)\n';
  try {
    const rows = await grab('inner-circle-worker', 40, 8);
    for (const [label, re] of TAGS) {
      const hit = [...rows].reverse().find(r => re.test(r.message));
      out += hit ? `- **${label}** (${hit.timestamp.slice(11, 16)} UTC): ${hit.message.replace(/\s+/g, ' ').slice(0, 330)}\n` : `- **${label}**: no line in the last 40 min\n`;
    }
    const stmt = rows.filter(r => /statement timeout/.test(r.message)).length;
    out += `- Database timeouts in the sampled window: ${stmt}\n`;
  } catch (e) { out += `- worker logs unreadable: ${e.message}\n`; }
  try {
    const rows = await grab('eu-uk-monitor', 180, 3); const last = rows.slice(-3).map(r => `${r.timestamp.slice(11, 16)} ${r.message.replace(/\s+/g, ' ').slice(0, 160)}`);
    out += `- **eu-uk-monitor** latest: ${last.join(' | ') || 'no lines in the last 3h'}\n`;
  } catch (e) { out += `- eu-uk-monitor logs unreadable: ${e.message}\n`; }
  return out;
}
const reports = await selfReports();

const fmtAge = h => h < 1 ? `${Math.round(h * 60)}m` : h < 48 ? `${h.toFixed(1)}h` : `${(h / 24).toFixed(0)}d`;
let body = '';
for (const lane of Object.keys(LANES)) {
  const rs = results.filter(x => x.lane === lane);
  const tot24 = rs.reduce((n, x) => n + (x.c24 || 0), 0);
  body += `\n## ${lane} - ${tot24} posts in last 24h\n| Channel | Status | Last post | 24h | 7d (cap 100) |\n|---|---|---|---|---|\n`;
  for (const x of rs.sort((a, b) => (b.c24 || 0) - (a.c24 || 0)))
    body += `| ${x.name} | ${x.status === 'SILENT' ? '**SILENT**' : x.status} | ${x.ageH != null ? fmtAge(x.ageH) + ' ago' : (x.note || '-')} | ${x.c24 ?? '-'} | ${x.c7d ?? '-'} |\n`;
}
const head = alerts.length ? `**${alerts.length} thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}`
  : baseline ? `**Baseline run** - ${silentNow.length} channel(s) are already quiet. Tell me which are expected (retired or superseded) and I will stop counting them; anything NEW after this raises an alert.`
  : '**All clear** - no channel has newly gone quiet.';
const extra = `${recovered.length ? `\nRecovered since last run: ${recovered.join(', ')}\n` : ''}${silentNow.length ? `\nCurrently silent: ${silentNow.join(', ')}\n` : ''}${noaccess.length ? `\nBot cannot read: ${noaccess.map(x => x.name).join(', ')}\n` : ''}`;
const note = `---\nagent: bots\ndate: ${today}\nalerts: ${alerts.length}\nsilent: ${silentNow.length}\n---\n# Bots - ${today}\n\n${head}\n${extra}${reports}\n_Rule of thumb: a channel is "silent" when its quiet spell is over 6x its own normal gap between posts (minimum 12h). Dormant = nothing for 14+ days (retire candidates). This checks that bots are posting, not that the leads are good._\n${body}`;

fs.mkdirSync(path.join(OUT, 'daily'), { recursive: true }); fs.mkdirSync(STATE, { recursive: true });
fs.writeFileSync(path.join(OUT, 'daily', `${today}.md`), note);
fs.writeFileSync(path.join(OUT, 'status.md'), `# Bots - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\nSilent now: ${silentNow.length}\n\n${head}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(path.join(STATE, 'bots.json'), JSON.stringify({ silent: silentNow }));
console.log(note);

if (alerts.length) {
  try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Bots agent ${today}\n` + alerts.map(a => '- ' + a).join('\n').slice(0, 1800) }), signal: AbortSignal.timeout(20000) }); }
  catch (e) { console.log('discord post failed', e.message); }
}
