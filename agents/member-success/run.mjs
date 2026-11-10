// Member Success agent, v1. READ-ONLY, no LLM. Watches support tickets so no member waits unanswered.
// Ticket channels are named "ticket-<name>" and their topic holds "opener:<discord id>". If the LAST message in a ticket
// is from the opener (not staff or the bot), the member is waiting. Names stay out of the shared note: counts and ages only.
// Env: DISCORD_BOT_TOKEN, OUT_DIR, STATE_DIR
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out', STATE = process.env.STATE_DIR || './.state', PRIV = process.env.PRIVATE_DIR || './private';
const TOKEN = process.env.DISCORD_BOT_TOKEN; if (!TOKEN) { console.error('DISCORD_BOT_TOKEN missing'); process.exit(1); }
const GUILD = '973106983844577330', DEV_TIC = '1516535003196952656';
const today = new Date().toISOString().slice(0, 10), NOW = Date.now(), H = 36e5;
const api = async p => { for (let a = 0; a < 3; a++) { const r = await fetch('https://discord.com/api/v10' + p, { headers: { Authorization: 'Bot ' + TOKEN }, signal: AbortSignal.timeout(25000) }); if (r.status === 429) { const wait = ((await r.json()).retry_after || 1) * 1000 + 200; await new Promise(x => setTimeout(x, wait)); continue; } if (!r.ok) throw new Error(`${r.status} ${p}`); return r.json(); } throw new Error('rate limited'); };

let prev = {}; try { prev = JSON.parse(fs.readFileSync(path.join(STATE, 'member-success.json'), 'utf8')); } catch {}
const chans = (await api(`/guilds/${GUILD}/channels`)).filter(c => c.type === 0 && /^ticket-/.test(c.name));
const rows = [];
for (const c of chans) {
  const opener = (c.topic || '').match(/opener:(\d+)/)?.[1];
  let msgs = []; try { msgs = await api(`/channels/${c.id}/messages?limit=20`); } catch (e) { rows.push({ name: c.name, err: e.message }); continue; }
  await new Promise(x => setTimeout(x, 250));
  const human = msgs.filter(m => !m.author.bot);
  const last = human[0] || msgs[0];
  const openedAt = Number((BigInt(c.id) >> 22n) + 1420070400000n);               // channel creation time from its id
  const memberWaiting = !!last && !!opener && last.author.id === opener;
  const waitH = last ? (NOW - Date.parse(last.timestamp)) / H : null;
  rows.push({ name: c.name, id: c.id, ageD: (NOW - openedAt) / 864e5, memberWaiting, waitH, replies: human.length });
}
const open = rows.filter(r => !r.err);
const waiting = open.filter(r => r.memberWaiting);
const stale = waiting.filter(r => r.waitH > 12), old = open.filter(r => r.ageD > 14);
const alerts = [];
if (stale.length) alerts.push(`${stale.length} ticket(s) have a member waiting over 12h for a reply`);
if (old.length > (prev.old ?? 0)) alerts.push(`${old.length} ticket(s) open for over 14 days - close or resolve`);
const errs = rows.filter(r => r.err);
if (errs.length) alerts.push(`${errs.length} ticket channel(s) unreadable`);
const fmt = h => h == null ? '-' : h < 48 ? `${h.toFixed(0)}h` : `${(h / 24).toFixed(0)}d`;
const head = alerts.length ? `**${alerts.length} thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}` : (open.length ? '**All clear** - every open ticket has had the last word from staff.' : '**All clear** - no open tickets.');
const note = `---\nagent: member-success\ndate: ${today}\nalerts: ${alerts.length}\n---\n# Member Success - ${today}\n\n${head}\n\n- Open ticket channels: **${open.length}**; member waiting for a reply: **${waiting.length}** (over 12h: ${stale.length}); open over 14 days: ${old.length}\n\nTicket names are not in this shared note.\n`;
const priv = `# Tickets detail ${today} (Lewis only)\n\n${open.length ? open.sort((a, b) => (b.waitH || 0) - (a.waitH || 0)).map(r => `- #${r.name}: opened ${fmt(r.ageD * 24)} ago, ${r.memberWaiting ? `MEMBER WAITING ${fmt(r.waitH)}` : 'staff replied last'}, ${r.replies} human message(s)`).join('\n') : '- none'}\n`;
for (const d of [path.join(OUT, 'daily'), path.join(PRIV, 'member-success'), STATE]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(OUT, 'daily', `${today}.md`), note);
fs.writeFileSync(path.join(OUT, 'status.md'), `# Member Success - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\n${head}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(path.join(PRIV, 'member-success', `${today}.md`), priv);
fs.writeFileSync(path.join(STATE, 'member-success.json'), JSON.stringify({ old: old.length }));
console.log(note, priv);
if (alerts.length) { try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Member Success agent ${today}\n` + alerts.map(a => '- ' + a).join('\n') }), signal: AbortSignal.timeout(20000) }); } catch {} }
