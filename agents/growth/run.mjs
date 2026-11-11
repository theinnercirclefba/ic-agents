// Funnel and Retention agents, v1 (one script, two notes). READ-ONLY on Stripe (restricted read key). No LLM.
// Writes to OUT_DIR (the vault): Agents/Funnel-and-Conversion/{latest.md,state.json} and Agents/Retention/{latest.md,state.json}
// Names/emails never go to the shared vault: the member-level list goes to PRIVATE_DIR (Lewis-only repo) with masked emails.
// Env: STRIPE_READONLY_KEY, OUT_DIR, PRIVATE_DIR, optional DISCORD_BOT_TOKEN (alerts to Dev-TIC only when something gets worse)
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out', PRIV = process.env.PRIVATE_DIR || './private'; const key = process.env.STRIPE_READONLY_KEY;
const today = new Date().toISOString().slice(0, 10); const DEV_TIC = '1516535003196952656';
if (!key) { console.error('STRIPE_READONLY_KEY missing'); process.exit(1); }
const api = async p => { const r = await fetch('https://api.stripe.com/v1/' + p, { headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(30000) }); const j = await r.json(); if (j.error) throw new Error(j.error.message); return j; };
const all = async (p) => { const rows = []; let after = ''; for (let i = 0; i < 40; i++) { const j = await api(`${p}${p.includes('?') ? '&' : '?'}limit=100${after}`); rows.push(...j.data); if (!j.has_more) break; after = '&starting_after=' + j.data[j.data.length - 1].id; } return rows; };
const subs = await all('subscriptions?status=all&expand[]=data.customer');
const mo = t => new Date(t * 1000).toISOString().slice(0, 7);
const by = {}; for (const s of subs) { (by[mo(s.created)] ||= { new: 0, canc: 0 }).new++; if (s.canceled_at) (by[mo(s.canceled_at)] ||= { new: 0, canc: 0 }).canc++; }
const months = Object.entries(by).sort().slice(-7);
const live = subs.filter(s => ['active', 'trialing', 'past_due'].includes(s.status));
const monthly = it => { const p = it.price, a = (p.unit_amount || 0) * (it.quantity || 1) / 100, r = p.recurring; return !r ? 0 : r.interval === 'year' ? a / 12 : r.interval === 'month' ? a / (r.interval_count || 1) : 0; };
const mrr = Math.round(live.reduce((t, s) => t + s.items.data.reduce((u, it) => u + monthly(it), 0), 0));
const pastDue = subs.filter(s => s.status === 'past_due'); const ended = subs.filter(s => s.canceled_at || s.status === 'incomplete_expired');
const reasons = {}; ended.forEach(s => { const r = s.status === 'incomplete_expired' ? 'abandoned_checkout' : (s.cancellation_details?.reason || 'unknown'); reasons[r] = (reasons[r] || 0) + 1; });
const cohortDays = subs.filter(s => s.canceled_at && s.cancellation_details?.reason === 'cancellation_requested').map(s => (s.canceled_at - s.created) / 864e5);
const early = cohortDays.filter(d => d < 14).length;
// last 30 days
const t30 = Date.now() / 1000 - 30 * 864e5 / 1000; const new30 = subs.filter(s => s.created > t30).length, canc30 = subs.filter(s => s.canceled_at && s.canceled_at > t30).length;
// recent failed invoices
const inv = await all('invoices?status=open'); const liveIds = new Set(live.map(s => s.id));   // only invoices on subscriptions we can still save (old open invoices on ended subs are noise)
const failing = inv.filter(i => i.attempt_count > 0 && i.status === 'open' && liveIds.has(typeof i.subscription === 'string' ? i.subscription : i.subscription?.id));
const masked = e => { if (!e) return '(no email)'; const [u, d] = e.split('@'); return u.slice(0, 2) + '***@' + d; };

const sf = (d) => path.join(OUT, 'Agents', d, 'state.json'); const rd = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {}; } };
const pf = rd(sf('Retention')), ff = rd(sf('Funnel-and-Conversion'));
const alerts = [];
if (pf.pastDue != null && pastDue.length > pf.pastDue) alerts.push(`Past-due subscriptions rose to ${pastDue.length} (was ${pf.pastDue})`);
if (pf.failing != null && failing.length > pf.failing) alerts.push(`Open invoices with failed payment attempts rose to ${failing.length} (was ${pf.failing})`);
if (ff.live != null && live.length < ff.live - 2) alerts.push(`Live subscriptions fell to ${live.length} (was ${ff.live})`);

const write = (dir, body, state) => { const d = path.join(OUT, 'Agents', dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'latest.md'), body); fs.writeFileSync(path.join(d, 'state.json'), JSON.stringify(state)); fs.writeFileSync(path.join(d, 'status.md'), `# ${dir} - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\nSee latest.md\n`); };
const fmtM = months.map(([m, v]) => `| ${m} | ${v.new} | ${v.canc} | ${v.new - v.canc >= 0 ? '+' : ''}${v.new - v.canc} |`).join('\n');
write('Funnel-and-Conversion', `---\nagent: funnel-and-conversion\ndate: ${today}\nalerts: ${alerts.length}\n---\n# Funnel - ${today}\n\n${alerts.length ? alerts.map(a => '- ' + a).join('\n') : '**All clear** - nothing got worse.'}\n\n## Bottom of the funnel (Stripe)\n- Live subscriptions: **${live.length}** (past due ${pastDue.length}). Approx recurring revenue: **£${mrr}/month**.\n- Last 30 days: **${new30} new**, **${canc30} cancelled** (net ${new30 - canc30 >= 0 ? '+' : ''}${new30 - canc30}).\n\n| Month | New | Cancelled | Net |\n|---|---|---|---|\n${fmtM}\n\n(Cancelled counts the month the cancellation was requested, which may be before access ends.)\n\n## Not measured yet\n- Website visits, free-lead sign-ups and Discord joins: the PostHog analytics is built but has no key set in production. Until it is on, the top of the funnel is a blind spot.\n`, { live: live.length, mrr, new30, canc30 });
write('Retention', `---\nagent: retention\ndate: ${today}\nalerts: ${alerts.length}\n---\n# Retention - ${today}\n\n${alerts.length ? alerts.map(a => '- ' + a).join('\n') : '**All clear** - nothing got worse.'}\n\n- Past-due subscriptions: **${pastDue.length}**; open invoices with failed attempts: **${failing.length}** (recoverable money: dunning is the quickest win).\n- Subscriptions ever: **${subs.length}**; ended: **${ended.length}**.\n- Why they ended: ${Object.entries(reasons).map(([r, n]) => `${r.replace(/_/g, ' ')} ${n}`).join(', ')}.\n- Of ${cohortDays.length} member-requested cancellations, **${early}** (${cohortDays.length ? Math.round(100 * early / cohortDays.length) : 0}%) were requested within 14 days of starting. The first two weeks decide retention.\n\nMember-level list (masked emails) is in the private repo, not here.\n`, { pastDue: pastDue.length, failing: failing.length, live: live.length });
fs.mkdirSync(path.join(PRIV, 'reports', 'retention'), { recursive: true });
fs.writeFileSync(path.join(PRIV, 'reports', 'retention', today + '.md'), `# Retention detail ${today} (Lewis only)\n\n## Past due\n${pastDue.map(s => `- ${masked(s.customer?.email)} - ${s.items.data[0]?.price?.nickname || s.items.data[0]?.price?.unit_amount / 100} - since ${new Date((s.current_period_start || s.created) * 1000).toISOString().slice(0, 10)}`).join('\n') || '- none'}\n\n## Open invoices with failed attempts\n${failing.map(i => `- ${masked(i.customer_email)} - £${(i.amount_due / 100).toFixed(2)} - attempts ${i.attempt_count}`).join('\n') || '- none'}\n`);
console.log(fs.readFileSync(path.join(OUT, 'Agents', 'Funnel-and-Conversion', 'latest.md'), 'utf8')); console.log(fs.readFileSync(path.join(OUT, 'Agents', 'Retention', 'latest.md'), 'utf8'));
if (alerts.length && process.env.DISCORD_BOT_TOKEN) { try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Growth/Retention ${today}:\n` + alerts.map(a => '- ' + a).join('\n') }) }); } catch {} }
