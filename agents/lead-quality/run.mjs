// Lead Quality agent, v1. READ-ONLY, no LLM. Weekly report on how trustworthy the leads we POST are, using sanity rules on the engine's own numbers.
// It does not change posting. It measures, so a pre-post gate in the worker can be justified and tuned (that change is a pull request).
// Rules (a lead is "suspect" if ANY applies): ROI over 150% (almost always a wrong match), fees below the plausible floor, profit that does not
// reconcile with sell - buy - fees, non-EAN match, multi-pack, zero-rated/odd VAT flag. "Not winnable" (Amazon holds the Buy Box) is counted separately.
// Env: OA_SUPABASE_SERVICE_ROLE_KEY, OUT_DIR, optional DISCORD_BOT_TOKEN (alert when quality drops)
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out'; const key = process.env.OA_SUPABASE_SERVICE_ROLE_KEY; if (!key) { console.error('OA_SUPABASE_SERVICE_ROLE_KEY missing'); process.exit(1); }
const today = new Date().toISOString().slice(0, 10); const DEV_TIC = '1516535003196952656'; const H = { apikey: key, Authorization: 'Bearer ' + key };
const since = new Date(Date.now() - 7 * 864e5).toISOString();
const sel = 'id,retailer,retail_price_pence,amazon_buy_box_pence,fees_non_vat_reg_pence,profit_non_vat_reg_pence,roi_non_vat_reg,match_type,monthly_sold,buy_box_is_amazon,amazon_pack,vat_rate_flag,posted_at';
const rows = []; let last = 0;
for (let i = 0; i < 40; i++) {
  const r = await fetch(`https://gchubshalbnwtjufczee.supabase.co/rest/v1/oa_pings?select=${sel}&status=eq.posted&posted_at=gte.${since}&id=gt.${last}&order=id.asc&limit=1000`, { headers: H, signal: AbortSignal.timeout(60000) });
  if (!r.ok) { console.error('query failed', r.status); process.exit(2); } const j = await r.json(); rows.push(...j); if (j.length < 1000) break; last = j[j.length - 1].id;
}
const feeFloor = s => Math.round((Math.round(s * (s > 1000 ? 0.15 : 0.08)) + 183) * 1.2);
const why = x => {
  const f = [], sell = x.amazon_buy_box_pence, buy = x.retail_price_pence, fee = x.fees_non_vat_reg_pence;
  if (!sell || !buy || fee == null) return ['missing price data'];
  if (x.match_type !== 'ean') f.push('not an EAN match');
  if (x.roi_non_vat_reg > 1.5) f.push('ROI over 150% (likely wrong match)');
  if (fee < feeFloor(sell)) f.push('fees below plausible floor');
  if (Math.abs(sell - buy - fee - x.profit_non_vat_reg_pence) > 2) f.push('profit does not reconcile');
  if (x.amazon_pack && Number(x.amazon_pack) > 1) f.push('multi-pack');
  if (x.vat_rate_flag) f.push('zero/reduced VAT flag');
  return f;
};
let clean = 0, notWin = 0; const reasons = {}, byRet = {}; let extreme = 0;
for (const x of rows) {
  const f = why(x); const b = (byRet[x.retailer] ||= { n: 0, bad: 0 }); b.n++;
  if (f.length) { b.bad++; f.forEach(r => reasons[r] = (reasons[r] || 0) + 1); } else clean++;
  if (x.buy_box_is_amazon) notWin++; if (x.roi_non_vat_reg > 4) extreme++;
}
const pct = (a, b) => b ? Math.round(100 * a / b) : 0; const cleanPct = pct(clean, rows.length);
const sf = path.join(OUT, 'Agents', 'Lead-Quality', 'state.json'); let prev = {}; try { prev = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}
const alerts = []; if (prev.cleanPct != null && cleanPct <= prev.cleanPct - 10) alerts.push(`Clean-lead share fell to ${cleanPct}% (was ${prev.cleanPct}%)`);
if (rows.length && cleanPct < 40) alerts.push(`Only ${cleanPct}% of leads posted in the last 7 days pass the sanity rules`);
const worst = Object.entries(byRet).filter(([, v]) => v.n >= 15).sort((a, b) => b[1].bad / b[1].n - a[1].bad / a[1].n).slice(0, 8);
const L = ['---', 'agent: lead-quality', 'date: ' + today, 'alerts: ' + alerts.length, '---', `# Lead quality - ${today}`, '',
  alerts.length ? `**${alerts.length} thing(s) need attention**\n${alerts.map(a => '- ' + a).join('\n')}` : '**All clear** - nothing got worse.', '',
  `Leads posted in the last 7 days: **${rows.length}**. Pass all sanity rules: **${clean} (${cleanPct}%)**${prev.cleanPct != null ? `; last run ${prev.cleanPct}%` : ''}. Amazon holds the Buy Box on ${notWin} (${pct(notWin, rows.length)}%). Leads with ROI over 400%: **${extreme}**.`, '',
  '## Why leads were flagged', ...Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([r, n]) => `- ${r}: ${n} (${pct(n, rows.length)}%)`), '',
  '## Retailers with the highest flagged share (15+ leads)', '| Retailer | Leads | Flagged | Share |', '|---|---|---|---|', ...worst.map(([r, v]) => `| ${r} | ${v.n} | ${v.bad} | ${pct(v.bad, v.n)}% |`), '',
  '_Caveats: wholesale/Qogita lines (B2B prices) and the verified-deals source may use a different profit basis or carry no Amazon price, so some flags there may be false alarms; check those lanes by hand before drawing conclusions. A flag is a warning, not proof the lead is bad: zero-rated VAT lines and multi-packs can be real opportunities with different maths. The point is that a member cannot tell which is which from the post. Fix path: a pre-post gate in the worker (pull request), then one-tap member feedback to measure real outcomes._'];
fs.mkdirSync(path.join(OUT, 'Agents', 'Lead-Quality'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'Agents', 'Lead-Quality', 'latest.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'Agents', 'Lead-Quality', 'status.md'), `# Lead Quality - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\nSee latest.md\n`);
fs.writeFileSync(sf, JSON.stringify({ cleanPct, n: rows.length, date: today }));
console.log(L.join('\n'));
if (alerts.length && process.env.DISCORD_BOT_TOKEN) { try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Lead Quality ${today}:\n` + alerts.map(a => '- ' + a).join('\n') }) }); } catch {} }
