// Chief of Staff, v1. Deterministic (no LLM). Reads every agent's latest note in the shared vault plus the inbox,
// and writes ONE page: 00-Start-Here/TODAY.md (+ Agents/Chief-of-Staff/daily/<date>.md). Posts a short brief to Dev-TIC.
// Env: VAULT_DIR (a checkout of ic-brain), DISCORD_BOT_TOKEN (optional)
import fs from 'node:fs'; import path from 'node:path';
import { triageInbox, suggest } from './triage.mjs';

const V = process.env.VAULT_DIR || '../vault';
const DEV_TIC = '1516535003196952656';
const now = new Date(), today = now.toISOString().slice(0, 10);
const AGENTS = [['Workflows-and-Optimisation', 'Workflows & Optimisation'], ['Accounts', 'Accounts'], ['Bots', 'Bots'], ['Marketing', 'Marketing'], ['Member-Success', 'Member Success'], ['Web-Fixer', 'Web Fixer'], ['Funnel-and-Conversion', 'Funnel'], ['Retention', 'Retention'], ['Community', 'Community'], ['Lead-Quality', 'Lead Quality']];
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };

const sections = [], needs = [], quiet = [];
for (const [dir, label] of AGENTS) {
  const status = rd(path.join(V, 'Agents', dir, 'status.md'));
  if (!status) { quiet.push(`${label} (not running yet)`); continue; }
  const lastRun = (status.match(/Last run:\s*(\S+)/) || [])[1];
  const alerts = Number((status.match(/Alerts:\s*(\d+)/) || [])[1] || 0);
  const ageH = lastRun ? (now - new Date(lastRun)) / 3.6e6 : 999;
  const note = rd(path.join(V, 'Agents', dir, 'daily', `${lastRun?.slice(0, 10)}.md`)) || '';
  const body = note.replace(/^---[\s\S]*?---\s*/, '');
  const headline = (body.split('\n## ')[0].split('\n').slice(1).filter(l => l.trim()).join('\n')) || '';   // text under the title, before first section
  if (ageH > 30) { needs.push(`${label} agent has not reported for ${Math.round(ageH)}h - it may be broken`); }
  if (alerts > 0) needs.push(`${label}: ${alerts} alert(s) - ${headline.split('\n').slice(1, 3).map(s => s.replace(/^- /, '')).join('; ').slice(0, 200)}`);
  sections.push(`### ${label}${alerts ? ` - ${alerts} to look at` : ' - all clear'}\n${headline.trim() || '(no summary)'}\n_Full note: [[Agents/${dir}/daily/${lastRun?.slice(0, 10)}]]_\n`);
}

await triageInbox(V, today).catch(e => console.log('triage error', e.message));
// Inbox: anything waiting for a human or the next triage
const inbox = [];
for (const who of ['AJ', 'Lewis']) {
  const d = path.join(V, 'Inbox', who); let fs2 = []; try { fs2 = fs.readdirSync(d).filter(f => f.endsWith('.md')); } catch {}
  for (const f of fs2) {
    const t = rd(path.join(d, f)) || '';
    const first = t.replace(/^---[\s\S]*?---\s*/, '').split('\n').map(s => s.replace(/^#+\s*/, '').trim()).find(Boolean) || '(empty)';
    const st = (t.match(/status:\s*(\w+)/) || [])[1] || 'new';
    const ageD = Math.round((now - fs.statSync(path.join(d, f)).mtime) / 864e5);
    if (st === 'new' || st === 'waiting') inbox.push(`- **${who}**: ${f.replace('.md', '')} - ${first.slice(0, 120)} (${ageD}d old)`);
  }
}
if (inbox.length) needs.push(`${inbox.length} inbox suggestion(s) waiting for an answer`);

// Urgent items pinned by hand in Agents/Open-Issues.md (any line containing [URGENT...]) always go to the top
const issues = rd(path.join(V, 'Agents', 'Open-Issues.md')) || '';
for (const line of issues.split('\n').filter(l => /\[URGENT/.test(l)).slice(0, 3).reverse())
  needs.unshift('URGENT: ' + line.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').replace(/\[URGENT[^\]]*\]\s*/, '').slice(0, 170));
const steps = await suggest(V, needs).catch(() => []);
const state = needs.length ? `**${needs.length} thing(s) need you today**` : '**Nothing needs you today.**';
const page = `---
type: today
date: ${today}
updated: ${now.toISOString()}
---
# Today - ${today}

${state}
${needs.map(n => '- ' + n).join('\n')}

${steps.length ? ['## Suggested next steps (drafted by the Chief, not yet done)', ...steps.map(x => '- ' + x), '', ''].join('\n') : ''}Rules unchanged: refunds and payouts are Lewis only; role changes and member messages need a tap; code ships by pull request.

## Inbox (AJ and Lewis drop ideas in \`Inbox/\`)
${inbox.length ? inbox.join('\n') : '- empty'}

## Agents
${sections.join('\n')}
${quiet.length ? `\n_Not running yet: ${quiet.join(', ')}._\n` : ''}
_Written automatically by the Chief of Staff agent at ${now.toISOString().slice(11, 16)} UTC. Detailed Accounts names are in the private repo, not here._
`;

fs.mkdirSync(path.join(V, '00-Start-Here'), { recursive: true });
fs.mkdirSync(path.join(V, 'Agents', 'Chief-of-Staff', 'daily'), { recursive: true });
fs.writeFileSync(path.join(V, '00-Start-Here', 'TODAY.md'), page);
fs.writeFileSync(path.join(V, 'Agents', 'Chief-of-Staff', 'daily', `${today}.md`), page);
fs.writeFileSync(path.join(V, 'Agents', 'Chief-of-Staff', 'status.md'), `# Chief of Staff - status\n\nLast run: ${now.toISOString()}\nAlerts: ${needs.length}\n\nSee daily/${today}.md\n`);
console.log(page);

if (process.env.DISCORD_BOT_TOKEN) {
  const msg = `Morning brief ${today}: ${needs.length ? needs.length + ' thing(s) need attention' : 'all clear'}\n` + needs.map(n => '- ' + n).join('\n').slice(0, 1500);
  try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: msg }), signal: AbortSignal.timeout(20000) }); } catch (e) { console.log('discord post failed', e.message); }
}
