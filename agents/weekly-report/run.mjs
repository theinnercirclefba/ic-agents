// Weekly business report (Mondays). Deterministic, no LLM. Reads the latest note from each agent in the vault,
// writes 00-Start-Here/WEEKLY.md and DMs Lewis a short summary on Discord. Sends nothing to members.
// Env: VAULT_DIR, DISCORD_BOT_TOKEN
import fs from 'node:fs'; import path from 'node:path';
const V = process.env.VAULT_DIR || './vault', TOKEN = process.env.DISCORD_BOT_TOKEN; const LEWIS_ID = '173821550535901185';
const today = new Date().toISOString().slice(0, 10);
const rd = f => { try { return fs.readFileSync(path.join(V, f), 'utf8'); } catch { return null; } };
const body = t => t.replace(/^---[\s\S]*?---\s*/, '');
const alertsOf = t => Number((t.match(/^alerts:\s*(\d+)/m) || [])[1] || 0);
const AREAS = [
  ['Money and members (Stripe)', 'Agents/Funnel-and-Conversion/latest.md', 9],
  ['Retention', 'Agents/Retention/latest.md', 8],
  ['Lead quality', 'Agents/Lead-Quality/latest.md', 8],
  ['Discord community', 'Agents/Community/latest.md', 8],
  ['Website and search', 'Agents/Web-Fixer/status.md', 8],
  ['Social', 'Agents/Marketing/social/latest.md', 8],
  ['Reliability and cost', 'Agents/Workflows-and-Optimisation/status.md', 14],
];
const out = [`---\ntype: weekly-report\ndate: ${today}\n---\n# Weekly business report - ${today}\n`, '_Built from each agent\'s latest note. Facts only; decisions for Lewis/AJ are listed at the end._\n'];
const flags = [];
for (const [label, file, n] of AREAS) {
  const t = rd(file);
  if (!t) { out.push(`## ${label}\n_No note found (${file}) - this agent may not be running._\n`); flags.push(`${label}: no note`); continue; }
  const a = alertsOf(t); if (a) flags.push(`${label}: ${a} alert(s)`);
  const lines = body(t).split('\n').filter(l => l.trim()).slice(0, n).join('\n');
  out.push(`## ${label}${a ? ` - ${a} to look at` : ''}\n${lines}\n`);
}
// Decisions: urgent lines + open decisions list in Open-Issues
const issues = rd('Agents/Open-Issues.md') || '';
const urgent = issues.split('\n').filter(l => /\[URGENT/.test(l)).slice(0, 5);
const decisions = issues.split('\n').filter(l => /decision|waiting on (Lewis|AJ)|needs (Lewis|AJ)/i.test(l)).slice(0, 8);
out.push('## Decisions and blockers', ...(urgent.length ? ['**Urgent**', ...urgent] : []), ...(decisions.length ? decisions : ['- None listed.']), '', '_Authority: money, member messages (until wording is approved), deletions and bans stay with Lewis/AJ._\n');
const dir = path.join(V, '00-Start-Here'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'WEEKLY.md'), out.join('\n'));
console.log(out.join('\n'));

if (TOKEN) {
  const funnel = rd('Agents/Funnel-and-Conversion/latest.md') || '';
  const live = (funnel.match(/Live subscriptions: \*\*(\d+)\*\*[^\n]*?recurring revenue: \*\*([^*]+)\*\*/) || []);
  const thirty = (funnel.match(/Last 30 days: ([^\n]+)/) || [])[1] || '';
  const msg = [`**Weekly Inner Circle report - ${today}**`, live[1] ? `Members: ${live[1]} live, ~${live[2]}. Last 30 days: ${thirty}` : 'Members: see report.', flags.length ? `Needs a look: ${flags.join('; ')}` : 'All agents clear.', urgent.length ? `Urgent: ${urgent.length} item(s) in Open-Issues.` : '', 'Full page: vault 00-Start-Here/WEEKLY.md'].filter(Boolean).join('\n');
  const h = { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' };
  try {
    const ch = await (await fetch('https://discord.com/api/v10/users/@me/channels', { method: 'POST', headers: h, body: JSON.stringify({ recipient_id: LEWIS_ID }) })).json();
    const r = await fetch(`https://discord.com/api/v10/channels/${ch.id}/messages`, { method: 'POST', headers: h, body: JSON.stringify({ content: msg.slice(0, 1900) }) });
    console.log('DM', r.status);
  } catch (e) { console.log('DM failed', e.message); }
}
