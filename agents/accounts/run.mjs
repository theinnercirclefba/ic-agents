// Accounts agent, v1. READ-ONLY. No LLM, no writes to Stripe/Discord/Supabase, never executes anything.
// Calls the existing admin endpoint /api/admin/roster-audit (Stripe <-> Supabase <-> Discord cross-check).
//  - Shared vault note (OUT_DIR): counts and changes only. No names, no emails.
//  - Private report (PRIVATE_DIR, Lewis-only repo): who is mismatched, with masked emails, plus PROPOSED actions.
//  - Discord Dev-TIC ping only when something got worse; counts only.
// Env: IC_ADMIN_SECRET, DISCORD_BOT_TOKEN (optional), OUT_DIR, PRIVATE_DIR, STATE_DIR
import fs from 'node:fs'; import path from 'node:path';

const OUT = process.env.OUT_DIR || './out', PRIV = process.env.PRIVATE_DIR || './private', STATE = process.env.STATE_DIR || './.state';
const DEV_TIC = '1516535003196952656';
const today = new Date().toISOString().slice(0, 10);
const mask = e => !e ? 'no email' : e.replace(/^(.).*?(@.*)$/, '$1***$2');
const key = process.env.IC_ADMIN_SECRET;
if (!key) { console.error('IC_ADMIN_SECRET missing'); process.exit(1); }

let j;
try {
  const r = await fetch(`https://theinnercirclefba.com/api/admin/roster-audit?key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(90000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  j = await r.json(); if (j.error) throw new Error(j.error);
} catch (e) {
  const msg = `Accounts agent could not read the roster audit: ${e.message}`;
  console.error(msg);
  if (process.env.DISCORD_BOT_TOKEN) await ping([msg]);
  process.exit(1);
}

const s = j.summary, m = j.monthly, L = j.lists;
// Lewis's rulings (expected.json) split the "paid role, no Stripe record" list so known exceptions stop counting as problems
const EXP = JSON.parse(fs.readFileSync(new URL('./expected.json', import.meta.url), 'utf8'));
const idOf = x => String(x.discord_id);
const expected = L.leak.filter(x => EXP.comped[idOf(x)] || EXP.staff[idOf(x)]);
const shouldPay = L.leak.filter(x => EXP.should_pay[idOf(x)]);
const unconfirmed = L.leak.filter(x => EXP.unconfirmed[idOf(x)]);
const classified = new Set([...expected, ...shouldPay, ...unconfirmed].map(idOf));
const unclassified = L.leak.filter(x => !classified.has(idOf(x)));
s.unclassified = unclassified.length;
let prev = null; try { prev = JSON.parse(fs.readFileSync(path.join(STATE, 'accounts.json'), 'utf8')); } catch {}
const d = (now, was) => was == null ? '' : now === was ? ' (no change)' : ` (${now > was ? '+' : ''}${now - was} since last run)`;
const p = prev?.summary || {}, pm = prev?.monthly || {};

// What got worse since the last run (first run = baseline, no worsening alerts except "paying but no access")
const alerts = [];
if (s.activeStripe_noPaidRole > 0) alerts.push(`${s.activeStripe_noPaidRole} paying member(s) have NO paid role (no access)`);
if (prev) {
  if (s.paidRole_inactiveStripe > (p.paidRole_inactiveStripe ?? 0)) alerts.push(`Paid role but subscription not active: ${p.paidRole_inactiveStripe ?? 0} -> ${s.paidRole_inactiveStripe}`);
  if (p.unclassified != null && s.unclassified > p.unclassified) alerts.push(`New paid-role holder with no Stripe record and no ruling: ${p.unclassified ?? 0} -> ${s.unclassified}`);
  if (m.past_due > (pm.past_due ?? 0)) alerts.push(`Past-due subscriptions: ${pm.past_due ?? 0} -> ${m.past_due}`);
  if (s.activeStripe_notInGuild > (p.activeStripe_notInGuild ?? 0)) alerts.push(`Paying but not in the Discord server: ${p.activeStripe_notInGuild ?? 0} -> ${s.activeStripe_notInGuild}`);
  if (m.active < (pm.active ?? 0)) alerts.push(`Active subscriptions fell: ${pm.active} -> ${m.active}`);
}

const tiers = Object.entries(m.byTierActive || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
const head = alerts.length ? `**${alerts.length} thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}` : '**All clear** - nothing got worse.';
const vault = `---
agent: accounts
date: ${today}
alerts: ${alerts.length}
---
# Accounts - ${today}

${head}

## Members and payments
- Discord server members: **${j.guildMembers}**; hold a paid role: **${j.paidRoleHolders}**
- Active subscriptions: **${m.active}**${d(m.active, pm.active)} (${tiers})
- Past due: **${m.past_due}**${d(m.past_due, pm.past_due)} - cancelled all-time: ${m.cancelled} - new this month: ${m.newThisMonth}

## Role vs payment checks
- Paid role and active subscription (healthy): **${s.paidRole_activeStripe}**
- Paid role but subscription NOT active: **${s.paidRole_inactiveStripe}**${d(s.paidRole_inactiveStripe, p.paidRole_inactiveStripe)}
- Paid role with no Stripe record: **${s.leak_paidRole_noStripe}** = ${expected.length} expected (staff/comped), ${shouldPay.length} Lewis wants paying, ${unconfirmed.length} unconfirmed, **${unclassified.length} not yet classified**${d(s.unclassified, p.unclassified)}
- Paying but no paid role (should be 0): **${s.activeStripe_noPaidRole}**
- Paying but not in the Discord server: **${s.activeStripe_notInGuild}** - paying with no Discord linked: **${s.activeStripe_noDiscordLinked}**

Names are not in this shared note. Lewis has the detailed list privately.
`;

const row = x => `- ${x.username || x.handle || '?'} (@${x.handle || '?'}, id ${x.discord_id || 'none'}) - roles: ${(x.roles || []).join('/') || 'none'} - stripe: ${x.stripe_status || x.status || '?'} - tier: ${x.tier || '?'} - ${mask(x.email)}`;
const sect = (title, arr, proposal) => `## ${title} (${arr.length})\n${arr.length ? arr.map(row).join('\n') : '- none'}\n${arr.length && proposal ? `\n_Proposed (NOT done - needs your tap):_ ${proposal}\n` : ''}`;
const priv = `# Accounts detail ${today} (Lewis only - not for the shared vault)

Nothing here has been changed. Role removals and anything involving money wait for you.

${sect('Paid role, subscription not active', L.inactive, 'review each; if genuinely lapsed beyond grace, remove the paid role.')}
${sect('Paying but no paid role', L.activeNoPaidRole, 'assign the correct role - they are paying for access they do not have.')}
${sect('Paying but not in the Discord server', L.activeNotInGuild, 'send them the invite link.')}
${sect('Paying with no Discord linked', L.activeNoDiscord, 'send the /link page so they can connect Discord.')}
${sect('Lewis wants these paying (no Stripe record yet)', shouldPay, 'invite each to link Discord and subscribe at theinnercirclefba.com/link; draft a friendly DM for Lewis/AJ to send.')}
${sect('Unconfirmed (Lewis not sure)', unconfirmed, 'Lewis to decide: comp, start paying, or remove the role.')}
${sect('Not yet classified', unclassified, 'tell me for each: staff, comped, should pay, or remove.')}
## Expected exceptions (${expected.length}) - no action
${expected.map(x => `- ${EXP.comped[idOf(x)] || EXP.staff[idOf(x)]}`).join('\n') || '- none'}
`;

fs.mkdirSync(path.join(OUT, 'daily'), { recursive: true }); fs.mkdirSync(path.join(PRIV, 'accounts'), { recursive: true }); fs.mkdirSync(STATE, { recursive: true });
fs.writeFileSync(path.join(OUT, 'daily', `${today}.md`), vault);
fs.writeFileSync(path.join(OUT, 'status.md'), `# Accounts - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\n${head}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(path.join(PRIV, 'accounts', `${today}.md`), priv);
fs.writeFileSync(path.join(STATE, 'accounts.json'), JSON.stringify({ summary: s, monthly: { active: m.active, past_due: m.past_due } }));
// (state now includes s.unclassified)
console.log(vault);

async function ping(lines) {
  try {
    await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Accounts agent ${today}\n` + lines.map(a => '- ' + a).join('\n').slice(0, 1800) }), signal: AbortSignal.timeout(20000) });
  } catch (e) { console.log('discord post failed', e.message); }
}
if (alerts.length && process.env.DISCORD_BOT_TOKEN) await ping(alerts);
