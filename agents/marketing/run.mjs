// Marketing agent, v1. READ-ONLY, no LLM, costs nothing. Three jobs it can do from the cloud today:
//  1) SEO / AEO technical audit of the public sites (title, meta, canonical, social tags, JSON-LD, robots, AI-crawler access, sitemap, llms.txt)
//  2) Discord audience growth and activity (member count trend, public-channel activity)
//  3) Mobile page-speed score (Google PageSpeed Insights, free tier)
// NOT visible from the cloud yet: social posting results (the posting jobs and their ledger live on Lewis's laptop).
// Env: DISCORD_BOT_TOKEN, OUT_DIR, STATE_DIR
import fs from 'node:fs'; import path from 'node:path';

const OUT = process.env.OUT_DIR || './out', STATE = process.env.STATE_DIR || './.state';
const TOKEN = process.env.DISCORD_BOT_TOKEN, GUILD = '973106983844577330', DEV_TIC = '1516535003196952656';
const today = new Date().toISOString().slice(0, 10);
const UA = 'Mozilla/5.0 (compatible; IC-marketing-agent)';
const alerts = [], out = [];
let prev = {}; try { prev = JSON.parse(fs.readFileSync(path.join(STATE, 'marketing.json'), 'utf8')); } catch {}
const next = { ...prev };
const add = s => out.push(s);
const get = async (u, ms = 25000) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(ms) }); return { r, t: await r.text() }; };

// ---------- 1. SEO / AEO audit ----------
const SITES = [['theinnercirclefba.com', ['/', '/pricing', '/about/lewis-hull', '/offer/leads']], ['the-inner-circle.uk', ['/']]];
const AI_BOTS = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot', 'OAI-SearchBot'];
add('## SEO and AI-search (AEO) checks');
for (const [host, pages] of SITES) {
  add(`\n### ${host}`);
  // robots.txt
  try {
    const { r, t } = await get(`https://${host}/robots.txt`);
    if (!r.ok) { add(`- robots.txt: HTTP ${r.status}`); alerts.push(`${host}/robots.txt returned ${r.status}`); }
    else {
      const blocks = AI_BOTS.filter(b => new RegExp(`user-agent:\\s*${b}[\\s\\S]*?disallow:\\s*/\\s*(\\n|$)`, 'i').test(t));
      const allDisallow = /user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*(\n|$)/i.test(t);
      add(`- robots.txt OK; sitemap line: ${/sitemap:/i.test(t) ? 'yes' : 'NO'}; blocks everyone: ${allDisallow ? '**YES**' : 'no'}; AI crawlers blocked: ${blocks.length ? blocks.join(', ') : 'none (all allowed)'}`);
      if (allDisallow) alerts.push(`${host} robots.txt blocks ALL crawlers`);
      const key = `ai_blocked_${host}`; const cur = blocks.join(','); if (key in prev && prev[key] !== cur) alerts.push(`${host}: AI-crawler access changed (${prev[key] || 'none'} -> ${cur || 'none'})`); next[key] = cur;
    }
  } catch (e) { add(`- robots.txt unreadable: ${e.message}`); }
  // sitemap
  try {
    const { r, t } = await get(`https://${host}/sitemap.xml`);
    const urls = (t.match(/<loc>/g) || []).length;
    add(`- sitemap.xml: HTTP ${r.status}, ${urls} URLs`);
    if (!r.ok || urls === 0) alerts.push(`${host} sitemap.xml missing or empty (HTTP ${r.status})`);
    const k = `sitemap_${host}`; if (prev[k] && urls < prev[k] * 0.7) alerts.push(`${host} sitemap shrank: ${prev[k]} -> ${urls} URLs`); next[k] = urls;
  } catch (e) { add(`- sitemap unreadable: ${e.message}`); }
  // llms.txt (AI-search discovery file)
  try { const { r, t } = await get(`https://${host}/llms.txt`); add(`- llms.txt: ${r.ok && t.length > 50 ? `present (${t.length} bytes)` : `missing (HTTP ${r.status})`}`); } catch { add('- llms.txt: unreachable'); }
  // page checks
  for (const p of pages) {
    try {
      const { r, t } = await get(`https://${host}${p}`);
      if (!r.ok) { add(`- ${p}: **HTTP ${r.status}**`); alerts.push(`${host}${p} returned ${r.status}`); continue; }
      if (new URL(r.url).host.replace(/^www\./, '') !== host) { add(`- ${p}: redirects to ${new URL(r.url).host} (a link, not a page - not judged for SEO)`); continue; }
      const title = (t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || '';
      const meta = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{20,})/i.test(t) || /<meta[^>]+content=["']([^"']{20,})["'][^>]+name=["']description["']/i.test(t);
      const canon = /<link[^>]+rel=["']canonical["']/i.test(t), og = /property=["']og:title["']/i.test(t) && /property=["']og:image["']/i.test(t);
      const ld = (t.match(/application\/ld\+json/g) || []).length, h1 = (t.match(/<h1[\s>]/gi) || []).length, noindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(t);
      const probs = []; if (!title || title.length < 15) probs.push('title weak/missing'); if (title.length > 70) probs.push('title >70 chars'); if (!meta) probs.push('no meta description'); if (!canon) probs.push('no canonical'); if (!og) probs.push('no og:title/image'); if (h1 !== 1) probs.push(`${h1} h1s`); if (noindex) probs.push('**NOINDEX**');
      add(`- ${p}: ${probs.length ? 'issues - ' + probs.join(', ') : 'good'}; JSON-LD blocks: ${ld}; title: "${title.slice(0, 60)}"`);
      if (noindex) alerts.push(`${host}${p} is set to noindex`);
    } catch (e) { add(`- ${p}: unreachable (${e.message})`); alerts.push(`${host}${p} unreachable`); }
  }
}

// ---------- 2. Discord audience ----------
add('\n## Audience (Discord)');
if (!TOKEN) add('- DISCORD_BOT_TOKEN missing - skipped');
else {
  try {
    const g = await (await fetch(`https://discord.com/api/v10/guilds/${GUILD}?with_counts=true`, { headers: { Authorization: 'Bot ' + TOKEN } })).json();
    const members = g.approximate_member_count, online = g.approximate_presence_count;
    const hist = prev.members_hist || []; hist.push([today, members]); next.members_hist = hist.filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).slice(-60);
    const at = (days) => { const t = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10); const h = next.members_hist.filter(x => x[0] <= t).pop(); return h ? h[1] : null; };
    const d1 = at(1), d7 = at(7), d30 = at(30);
    const dl = (n, w) => w == null ? 'n/a yet' : `${n - w >= 0 ? '+' : ''}${n - w}`;
    add(`- Members: **${members}** (online now ${online}); change vs yesterday ${dl(members, d1)}, 7 days ${dl(members, d7)}, 30 days ${dl(members, d30)}`);
    if (d1 != null && members < d1 - Math.max(3, d1 * 0.03)) alerts.push(`Discord members dropped: ${d1} -> ${members}`);
    // public-channel activity
    const CH = [['hello', '1243713205013053512'], ['free-chat', '1523634027385589860'], ['server-success', '1194711209220517979'], ['sales-success', '1243706394075725919'], ['testimonials', '1297952224772882683'], ['referral-system', '1474447659116003451']];
    const rows = [];
    for (const [n, id] of CH) {
      try {
        const r = await fetch(`https://discord.com/api/v10/channels/${id}/messages?limit=100`, { headers: { Authorization: 'Bot ' + TOKEN } });
        if (!r.ok) { rows.push(`| ${n} | HTTP ${r.status} | | |`); continue; }
        const m = (await r.json()).map(x => Date.parse(x.timestamp)); const age = m.length ? (Date.now() - m[0]) / 36e5 : null;
        rows.push(`| ${n} | ${age == null ? '-' : age < 48 ? age.toFixed(0) + 'h ago' : Math.round(age / 24) + 'd ago'} | ${m.filter(x => Date.now() - x < 864e5).length} | ${m.filter(x => Date.now() - x < 7 * 864e5).length} |`);
      } catch { rows.push(`| ${n} | error | | |`); }
      await new Promise(r => setTimeout(r, 250));
    }
    add('\n| Public channel | Last post | 24h | 7d |\n|---|---|---|---|\n' + rows.join('\n'));
  } catch (e) { add(`- Discord unreadable: ${e.message}`); }
}

// ---------- 3. Mobile page speed ----------
add('\n## Page speed (Google PageSpeed, mobile)');
try {
  const u = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=' + encodeURIComponent('https://theinnercirclefba.com/');
  const r = await fetch(u, { signal: AbortSignal.timeout(90000) });
  if (!r.ok) add(`- unavailable today (HTTP ${r.status}; free quota)`);
  else {
    const j = await r.json(); const L = j.lighthouseResult; const score = Math.round((L.categories.performance.score || 0) * 100);
    const a = L.audits; add(`- Homepage mobile performance: **${score}/100** - LCP ${a['largest-contentful-paint']?.displayValue}, CLS ${a['cumulative-layout-shift']?.displayValue}, TBT ${a['total-blocking-time']?.displayValue}`);
    if (prev.psi != null && score < prev.psi - 10) alerts.push(`Homepage mobile speed fell: ${prev.psi} -> ${score}`); next.psi = score;
  }
} catch (e) { add(`- unavailable today (${e.message})`); }

add('\n## Not visible from the cloud yet\n- Social posting results (reels, carousels, motion posts, LinkedIn): the posting jobs and their ledger still run on Lewis\'s laptop, so this agent cannot see what was posted or how it performed. Moving them is the pending "always-on box" decision.');

// Standing issues are shown every day but only raised when NEW (so one long-known gap does not nag daily)
const allIssues = [...alerts]; const known = new Set(prev.knownIssues || []);
const firstRun = !prev.knownIssues;
alerts.length = 0; for (const a of allIssues) if (!known.has(a) && !firstRun) alerts.push(a);
next.knownIssues = allIssues;
const standing = allIssues.filter(a => !alerts.includes(a));
const head = alerts.length ? `**${alerts.length} NEW thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}` : (firstRun && allIssues.length ? '**Baseline run** - existing issues recorded; only new problems will raise alerts.' : '**All clear** - nothing new.')
  + (standing.length ? `\n\nStanding issues (known, not new):\n${standing.map(a => '- ' + a).join('\n')}` : '');
const note = `---\nagent: marketing\ndate: ${today}\nalerts: ${alerts.length}\n---\n# Marketing - ${today}\n\n${head}\n\n${out.join('\n')}\n`;
fs.mkdirSync(path.join(OUT, 'daily'), { recursive: true }); fs.mkdirSync(STATE, { recursive: true });
fs.writeFileSync(path.join(OUT, 'daily', `${today}.md`), note);
fs.writeFileSync(path.join(OUT, 'status.md'), `# Marketing - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\n${head}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(path.join(STATE, 'marketing.json'), JSON.stringify(next));
console.log(note);
if (alerts.length && TOKEN) { try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Marketing agent ${today}\n` + alerts.map(a => '- ' + a).join('\n').slice(0, 1800) }), signal: AbortSignal.timeout(20000) }); } catch {} }
