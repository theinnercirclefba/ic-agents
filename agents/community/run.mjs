// Community agent, v1. READ-ONLY, no LLM. Weekly audit of the Discord server: which channels are alive, which are dead, and proposals.
// It never changes a channel or role: it writes a report (Agents/Community/latest.md in the vault) with a retire/merge proposal list for a human tap.
// Env: DISCORD_BOT_TOKEN, OUT_DIR. Ticket channels are excluded (member names).
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out'; const TOKEN = process.env.DISCORD_BOT_TOKEN; if (!TOKEN) { console.error('DISCORD_BOT_TOKEN missing'); process.exit(1); }
const GUILD = '973106983844577330'; const today = new Date().toISOString().slice(0, 10); const NOW = Date.now(), D = 864e5;
const api = async p => { for (let a = 0; a < 4; a++) { const r = await fetch('https://discord.com/api/v10' + p, { headers: { Authorization: 'Bot ' + TOKEN }, signal: AbortSignal.timeout(25000) }); if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(x => setTimeout(x, (j.retry_after || 1) * 1000 + 200)); continue; } if (!r.ok) throw new Error(`${p} HTTP ${r.status}`); return r.json(); } throw new Error(p + ' rate limited'); };
const snow = id => id ? Number((BigInt(id) >> 22n)) + 1420070400000 : null;     // Discord snowflake -> ms timestamp

const chans = await api(`/guilds/${GUILD}/channels`);
const cats = Object.fromEntries(chans.filter(c => c.type === 4).map(c => [c.id, c.name]));
const text = chans.filter(c => (c.type === 0 || c.type === 5 || c.type === 15) && !/^ticket-/.test(c.name));
const roles = await api(`/guilds/${GUILD}/roles`); const everyone = roles.find(r => r.name === '@everyone');
const isPublic = c => { const ow = (c.permission_overwrites || []).find(o => o.id === GUILD); return !(ow && (BigInt(ow.deny) & 1024n)); };   // @everyone not denied VIEW_CHANNEL
const rows = text.map(c => { const t = snow(c.last_message_id); return { id: c.id, name: c.name, cat: cats[c.parent_id] || '(no category)', last: t, ageD: t ? Math.round((NOW - t) / D) : null, pub: isPublic(c), type: c.type }; });

// activity in the last 7 days for channels that had any (humans vs bots; unique human authors)
const humans = new Set(); const active = rows.filter(r => r.ageD != null && r.ageD <= 7);
for (const r of active.slice(0, 120)) {
  try {
    const m = await api(`/channels/${r.id}/messages?limit=100`); const w = m.filter(x => NOW - new Date(x.timestamp) < 7 * D);
    r.n7 = w.length; r.h7 = w.filter(x => !x.author.bot).length; r.hAuthors = new Set(w.filter(x => !x.author.bot).map(x => x.author.id));
    if (r.pub) r.hAuthors.forEach(a => humans.add(a));
  } catch (e) { r.n7 = null; }
  await new Promise(x => setTimeout(x, 120));
}
const grp = (f) => rows.filter(f);
const dead = grp(r => r.ageD == null || r.ageD > 60).sort((a, b) => (b.ageD ?? 9999) - (a.ageD ?? 9999));
const stale = grp(r => r.ageD != null && r.ageD > 14 && r.ageD <= 60);
const alive = grp(r => r.ageD != null && r.ageD <= 14);
const pubRows = rows.filter(r => r.pub);
const pubDead = pubRows.filter(r => r.ageD == null || r.ageD > 60);
const byCat = {}; rows.forEach(r => { const c = (byCat[r.cat] ||= { n: 0, dead: 0, alive: 0 }); c.n++; if (r.ageD == null || r.ageD > 60) c.dead++; if (r.ageD != null && r.ageD <= 14) c.alive++; });
const humanTop = active.filter(r => r.pub && r.h7).sort((a, b) => b.h7 - a.h7).slice(0, 8);
const sf = path.join(OUT, 'Agents', 'Community', 'state.json'); let prev = {}; try { prev = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}
const age = r => r.ageD == null ? 'never' : r.ageD + 'd ago';
const L = ['---', 'agent: community', 'date: ' + today, '---', `# Community audit - ${today}`, '',
  `**${rows.length} text channels** (tickets excluded): **${alive.length} posted in the last 14 days**, ${stale.length} quiet 15-60 days, **${dead.length} dead (no post for 60+ days)**${prev.dead != null ? `; last audit ${prev.dead} dead` : ''}.`,
  `Public channels: ${pubRows.length}, of which **${pubDead.length} are dead**. **${humans.size} different people** posted in public channels in the last 7 days (bots excluded).`, '',
  '## Public channels with human activity (last 7 days)', ...(humanTop.length ? humanTop.map(r => `- #${r.name}: ${r.h7} human posts from ${r.hAuthors.size} people`) : ['- none']), '',
  '## By category', '| Category | Channels | Active (14d) | Dead (60d+) |', '|---|---|---|---|', ...Object.entries(byCat).sort((a, b) => b[1].dead - a[1].dead).map(([c, v]) => `| ${c} | ${v.n} | ${v.alive} | ${v.dead} |`), '',
  '## Proposal: retire or archive (needs a human tap; nothing has been changed)', 'Dead for 60+ days, oldest first. Archive means move to an "Archive" category with posting off; never delete.', ...dead.slice(0, 60).map(r => `- #${r.name} (${r.cat}) - last post ${age(r)}${r.pub ? ' - PUBLIC' : ''}`), dead.length > 60 ? `- ...and ${dead.length - 60} more` : '', '',
  '## Proposal: merge candidates', ...Object.entries(byCat).filter(([, v]) => v.n >= 4 && v.dead / v.n >= 0.6).map(([c, v]) => `- Category "${c}": ${v.dead} of ${v.n} channels are dead. Merge the live ones into one channel and archive the rest.`), '',
  '_Rule: channel and role changes are proposals; Lewis or AJ tap to approve, then they are executed._'];
fs.mkdirSync(path.join(OUT, 'Agents', 'Community'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'Agents', 'Community', 'latest.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'Agents', 'Community', 'status.md'), `# Community - status\n\nLast run: ${new Date().toISOString()}\nAlerts: 0\n\nSee latest.md\n`);
fs.writeFileSync(sf, JSON.stringify({ dead: dead.length, alive: alive.length, humans7: humans.size, date: today }));
console.log(L.join('\n'));
