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

// ---- run ------------------------------------------------------------------
for (const [name, fn] of [['vercel', vercelCost], ['sites', sites], ['fly', fly]]) {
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
