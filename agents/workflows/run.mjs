// Workflows & Optimisation agent, v1. Deterministic checks, no LLM (so it costs nothing to run).
// Writes a daily note + status into OUT_DIR (the workflow then commits it to the ic-brain vault).
// Env: VERCEL_API_TOKEN, FLY_API_TOKEN, optional DISCORD_BOT_TOKEN (posts to Dev-TIC only when there are alerts).
import fs from 'node:fs'; import path from 'node:path';

const OUT = process.env.OUT_DIR || './out';
const TEAM = 'team_ORAlM9hGVs4Vc3V4iEXSKsiQ';
const DEV_TIC = '1516535003196952656';
const COST_TARGET_MONTHLY_USD = 30;
const today = new Date().toISOString().slice(0, 10);
const alerts = [], lines = [];
const add = (s = '') => lines.push(s);

async function jget(url, headers = {}, ms = 25000) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`${r.status} ${url.split('?')[0]}`);
  return r;
}

// ---- 1. Vercel cost -------------------------------------------------------
async function vercelCost() {
  const tok = process.env.VERCEL_API_TOKEN; if (!tok) { alerts.push('VERCEL_API_TOKEN missing - cost not checked'); return; }
  const iso = d => d.toISOString().replace(/\.\d+Z$/, 'Z');
  const now = new Date(), d7 = new Date(now - 7 * 864e5), d14 = new Date(now - 14 * 864e5);
  const sum = async (from, to) => {
    const t = await (await jget(`https://api.vercel.com/v1/billing/charges?teamId=${TEAM}&from=${iso(from)}&to=${iso(to)}`, { Authorization: 'Bearer ' + tok }, 60000)).text();
    const by = {}; let total = 0;
    for (const l of t.split('\n').filter(Boolean)) { const c = JSON.parse(l); const v = c.BilledCost || 0; total += v; by[c.ServiceName] = (by[c.ServiceName] || 0) + v; }
    return { total, by };
  };
  const [cur, prev] = [await sum(d7, now), await sum(d14, d7)];
  const perMonth = cur.total / 7 * 30 + 0; // run-rate from last 7 days (includes plan-fee accruals as billed)
  add('## Vercel cost'); add(`- Last 7 days: **$${cur.total.toFixed(2)}** (previous 7: $${prev.total.toFixed(2)}). Run-rate ~ **$${perMonth.toFixed(0)}/month** vs target $${COST_TARGET_MONTHLY_USD}.`);
  const top = Object.entries(cur.by).filter(([, v]) => v > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4);
  add('- Top lines: ' + (top.map(([k, v]) => `${k} $${v.toFixed(2)}`).join(', ') || 'none'));
  if (perMonth > COST_TARGET_MONTHLY_USD * 1.5) alerts.push(`Vercel run-rate ~$${perMonth.toFixed(0)}/month is above target $${COST_TARGET_MONTHLY_USD}`);
  if (prev.total > 1 && cur.total > prev.total * 1.5) alerts.push(`Vercel spend jumped: $${cur.total.toFixed(2)} vs $${prev.total.toFixed(2)} the week before`);
  add();
}

// ---- 2. Sites up ----------------------------------------------------------
async function sites() {
  // [url, critical]: critical ones alert when down. Includes the other Vercel-hosted businesses (replaces the laptop "Site Watch" task).
  const urls = [['https://theinnercirclefba.com/', true], ['https://the-inner-circle.uk/', true], ['https://inner-circle-website.fly.dev/', false],
    ['https://chopshop86.co.uk/', true], ['https://chopshop86.co.uk/app', true], ['https://chopshop86.co.uk/barbers', true], ['https://chopshop86.co.uk/api/config', true],
    ['https://flydrate.co.uk/', false], ['https://lucid-mirrors.vercel.app/', false]];
  add('## Sites');
  for (const [u, critical] of urls) {
    try { const r = await fetch(u, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (IC workflows agent)' }, signal: AbortSignal.timeout(20000) });
      const ok = r.status < 400; add(`- ${ok ? 'OK' : 'DOWN'} ${r.status} ${u}`); if (!ok && critical) alerts.push(`${u} returned ${r.status}${r.status === 402 ? ' - PAYMENT FAILED: Vercel has disabled the deployment' : ''}`);
    } catch (e) { add(`- DOWN ${u} (${e.message})`); if (critical) alerts.push(`${u} unreachable`); }
  }
  add();
}

// ---- 3. Fly machines ------------------------------------------------------
const EXPECT_STOPPED = new Set(['ic-fetch', 'ic-flaresolverr', 'a2a-personal-aj']);
async function fly() {
  const tok = process.env.FLY_API_TOKEN; if (!tok) { alerts.push('FLY_API_TOKEN missing - Fly not checked'); return; }
  const H = { Authorization: 'Bearer ' + tok };
  add('## Fly apps');
  const apps = ['ic-ops-box', 'a2a-keepa-free-watcher', 'a2a-personal-gt', 'a2a-personal-members', 'eu-uk-monitor', 'ic-argos-http', 'ic-http-scrapers', 'ic-social-bot', 'inner-circle-cron-exec', 'inner-circle-eany', 'inner-circle-worker', 'wholesaler-engine'];
  for (const a of apps) {
    try {
      const ms = await (await jget(`https://api.machines.dev/v1/apps/${a}/machines`, H)).json();
      const states = ms.map(m => m.state); const started = states.filter(s => s === 'started').length;
      const bad = ms.length === 0 || (started === 0 && !EXPECT_STOPPED.has(a));
      add(`- ${bad ? 'CHECK' : 'OK'} ${a}: ${started}/${ms.length} started`);
      if (bad) alerts.push(`Fly app ${a} has no started machine (${states.join(',') || 'no machines'})`);
    } catch (e) { add(`- ?? ${a}: ${e.message}`); alerts.push(`Fly app ${a} unreadable: ${e.message}`); }
  }
  add();
}

// ---- SP-API health (caught late on 6 Nov: the LWA secret expired and nothing alerted for 6 days) ----
async function spapi() {
  const tok = process.env.FLY_API_TOKEN; if (!tok) return;
  add('## Amazon SP-API health (Fly logs, last 90 min)');
  const bad = /LWA secret token you provided has expired|invalid_client|The security token included in the request is invalid/i;
  const four03 = /sellingpartnerapi.{0,200}[^0-9]403[^0-9]|[^0-9]403[^0-9].{0,200}sellingpartnerapi|SP-API.{0,80}[^0-9]403[^0-9]/i;
  for (const app of ['inner-circle-worker', 'inner-circle-eany', 'a2a-keepa-free-watcher', 'eu-uk-monitor']) {
    try {
      let t = String(BigInt(Date.now() - 90 * 60e3) * 1000000n), rows = [];
      for (let i = 0; i < 8; i++) {
        const r = await fetch(`https://api.fly.io/api/v1/apps/${app}/logs?next_token=${t}`, { headers: { Authorization: tok }, signal: AbortSignal.timeout(25000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json(); const d = (j.data || []).map(x => x.attributes?.message || ''); if (!d.length) break; rows.push(...d); t = j.meta?.next_token; if (!t) break;
      }
      const expired = rows.filter(m => bad.test(m)).length, f = rows.filter(m => four03.test(m)).length;
      add(`- ${expired || f > 20 ? 'PROBLEM' : 'ok'} ${app}: ${rows.length} log lines, credential errors ${expired}, SP-API 403s ${f}`);
      if (expired) alerts.push(`${app}: Amazon rejected its credentials ${expired} time(s) in the last 90 min (secret expired?). Run tools/apply-lwa-secret.mjs in ic-ops.`);
      else if (f > 20) alerts.push(`${app}: ${f} SP-API 403 responses in the last 90 min`);
    } catch (e) { add(`- ?? ${app}: logs unreadable (${e.message})`); }
  }
  add('');
}
// ---- Secret and token expiry calendar (alerts 21 days ahead) ----
async function expiries() {
  const E = [
    ['Meta data access (Inner Circle Ads user token; the token itself never expires)', '2026-12-14', 'Lewis re-authorises the Inner Circle Ads app, then update META_USER_TOKEN in GitHub (ic-agents) and ~/.claude/.secrets/meta-user-token'],
    ['Amazon SP-API LWA secret: Lucy app', '2027-03-24', 'saved 2026-09-25; Seller Central > Developer Console, then update Fly (LUCY_*)'],
    ['Amazon SP-API LWA secret: Sourcly app', '2027-04-27', 'DATE UNVERIFIED (expired 2026-10-29, rotation date not recorded): check and correct'],
    ['Amazon SP-API LWA secret: main app', '2027-05-09', 'rotated 2026-11-10; Seller Central > Developer Console, then node tools/apply-lwa-secret.mjs in ic-ops'],
    ['GitHub dispatch token (ic-ops-box GH_DISPATCH_TOKEN)', '2027-11-11', 'fine-grained token, Actions write on ic-agents + ic-finance'],
  ];
  add('## Expiry calendar');
  for (const [name, date, how] of E) {
    const days = Math.round((new Date(date) - Date.now()) / 864e5);
    add(`- ${days <= 21 ? 'SOON' : 'ok'} ${date} (${days} days): ${name}`);
    if (days <= 21) alerts.push(`${name} expires ${date} (${days} days). ${how}`);
  }
  add('');
}

// ---- run ------------------------------------------------------------------
for (const [name, fn] of [['vercel', vercelCost], ['sites', sites], ['fly', fly], ['spapi', spapi], ['expiries', expiries]]) {
  try { await fn(); } catch (e) { add(`## ${name}\n- check failed: ${e.message}\n`); alerts.push(`${name} check failed: ${e.message}`); }
}

const head = alerts.length ? `**${alerts.length} thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}` : '**All clear** - no alerts.';
const body = `---\nagent: workflows-and-optimisation\ndate: ${today}\nalerts: ${alerts.length}\n---\n# Workflows & Optimisation - ${today}\n\n${head}\n\n${lines.join('\n')}\n`;
fs.mkdirSync(path.join(OUT, 'daily'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'daily', `${today}.md`), body);
fs.writeFileSync(path.join(OUT, 'status.md'), `# Workflows & Optimisation - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\n${head}\n\nSee daily/${today}.md\n`);
console.log(body);

// Discord ping only when there are alerts
if (alerts.length && process.env.DISCORD_BOT_TOKEN) {
  try {
    await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Workflows agent ${today}: ${alerts.length} alert(s)\n` + alerts.map(a => '- ' + a).join('\n').slice(0, 1800) }), signal: AbortSignal.timeout(20000) });
  } catch (e) { console.log('discord post failed', e.message); }
}
