// Awin approval watcher (replaces Claude Desktop task "awin-approval-watch", which burned Claude usage to run one script).
// DMs Lewis on Discord when a pending Awin application flips to JOINED. Silent otherwise. First run only records a baseline.
// Env: AWIN_API_TOKEN, DISCORD_BOT_TOKEN, STATE_DIR
import fs from 'node:fs'; import path from 'node:path';
const PUBLISHER = process.env.AWIN_AFFID || '2969857', LEWIS_ID = '173821550535901185';
const AWIN = (process.env.AWIN_API_TOKEN || '').trim(), BOT = (process.env.DISCORD_BOT_TOKEN || '').trim();
const STATE = path.join(process.env.STATE_DIR || './.state', 'awin.json');
if (!AWIN) { console.error('AWIN_API_TOKEN missing'); process.exit(1); }

const r = await fetch(`https://api.awin.com/publishers/${PUBLISHER}/programmes?relationship=joined`, { headers: { Authorization: `Bearer ${AWIN}` }, signal: AbortSignal.timeout(30000) });
if (!r.ok) { console.error(`Awin HTTP ${r.status}`); process.exit(1); }
const joined = await r.json(); if (!Array.isArray(joined)) { console.error('unexpected Awin response'); process.exit(1); }

let prev = null; try { prev = JSON.parse(fs.readFileSync(STATE, 'utf8')).joined; } catch {}
const fresh = prev ? joined.filter(p => !new Set(prev).has(p.id)) : [];
fs.mkdirSync(path.dirname(STATE), { recursive: true });
fs.writeFileSync(STATE, JSON.stringify({ joined: joined.map(p => p.id) }));

if (!prev) { console.log(`baseline recorded: ${joined.length} joined programmes`); process.exit(0); }
if (!fresh.length) { console.log(`no new approvals (joined=${joined.length})`); process.exit(0); }

const list = fresh.map(p => `• ${p.name} (MID ${p.id})`).join('\n');
const msg = `✅ **Awin just approved ${fresh.length} programme(s):**\n${list}\n\nNext: run \`node scripts/sync-awin-merchants.mjs\` in the website repo, commit affiliate.ts and merge to deploy (switches these to direct-Awin). Check each has an OA scraper.`;
console.log(msg);
if (BOT) {
  const ch = await (await fetch('https://discord.com/api/v10/users/@me/channels', { method: 'POST', headers: { Authorization: `Bot ${BOT}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ recipient_id: LEWIS_ID }) })).json();
  if (ch.id) await fetch(`https://discord.com/api/v10/channels/${ch.id}/messages`, { method: 'POST', headers: { Authorization: `Bot ${BOT}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: msg }) });
  else console.error('could not open DM');
}
