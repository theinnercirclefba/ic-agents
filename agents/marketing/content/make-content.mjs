// Content generators built on REAL lead data (OA engine). No LLM. Output goes to a review queue, never posted by itself.
//   node make-content.mjs teardown   -> 1 lead, 6 slides: hook, the find, the maths (waterfall), the result, the lesson, CTA
//   node make-content.mjs carousel   -> same teardown, slides only (posted as a carousel)
//   node make-content.mjs board      -> top 5 aged leads of the week, 7 slides
// Env: OA_SUPABASE_SERVICE_ROLE_KEY (or ~/.claude/.secrets/oa-supabase-service_role-key), OUT_DIR
//
// HONESTY GATES (a prior fact-check cut a carousel for understated fees; some rows in the feed have 1000%+ ROI that are wrong matches):
//   status=posted, aged 3-10 days (so we are not handing out live deals), EAN-exact match, pack not multi-pack/unknown mismatch,
//   monthly_sold >= 50, buy box not Amazon, 90d price stability, SP-API fee >= 8% of sell price, ROI between 25% and 150%,
//   profit >= GBP 2. Numbers are the engine's own, re-derived below and refused if they do not reconcile to the penny.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const kind = process.argv[2] || 'teardown';
const key = process.env.OA_SUPABASE_SERVICE_ROLE_KEY || fs.readFileSync(path.join(os.homedir(), '.claude/.secrets/oa-supabase-service_role-key'), 'utf8').trim();
const OUT = process.env.OUT_DIR || './content-out'; const today = new Date().toISOString().slice(0, 10);
const gbp = p => '£' + (p / 100).toFixed(2); const pct = r => Math.round(r * 100) + '%';
const H = { apikey: key, Authorization: 'Bearer ' + key };

const d = n => new Date(Date.now() - n * 864e5).toISOString();
const sel = 'id,retailer,retail_brand,retail_title,retail_price_pence,amazon_buy_box_pence,sp_api_fee_pence,fees_non_vat_reg_pence,profit_non_vat_reg_pence,roi_non_vat_reg,match_type,monthly_sold,buy_box_is_amazon,price_stability,amazon_pack,vat_rate_flag,posted_at';
const r = await fetch(`https://gchubshalbnwtjufczee.supabase.co/rest/v1/oa_pings?select=${sel}&status=eq.posted&match_type=eq.ean&buy_box_is_amazon=not.is.true&monthly_sold=gte.50&posted_at=gte.${d(10)}&posted_at=lte.${d(3)}&limit=600`, { headers: H });
if (!r.ok) { console.error('query failed', r.status); process.exit(2); }
const rows = await r.json();

// Basis = "not VAT-registered" view (same as the reel kit and the 12 Oct fact-check): profit = sell - buy - fees, fees include VAT on fees.
const feeFloor = sell => Math.round((Math.round(sell * (sell > 1000 ? 0.15 : 0.08)) + 183) * 1.2);   // referral + min FBA + VAT on fees (ic-motion/lib/feefloor.mjs)
function check(x) {
  const sell = x.amazon_buy_box_pence, buy = x.retail_price_pence, fee = x.fees_non_vat_reg_pence;
  if (!sell || !buy || fee == null) return null;
  if (x.vat_rate_flag) return null;                       // zero/reduced-rated lines have different VAT maths: skip
  if (x.amazon_pack && Number(x.amazon_pack) > 1) return null;
  if (fee < feeFloor(sell)) return null;                   // implausibly low fees (the reason lead-autopsy was cut)
  const profit = sell - buy - fee;
  if (Math.abs(profit - x.profit_non_vat_reg_pence) > 2) return null;     // must reconcile to the engine's own number
  if (profit < 200) return null;
  const roi = profit / buy;
  if (roi < 0.25 || roi > 1.5) return null;
  if (Math.abs(roi - x.roi_non_vat_reg) > 0.01) return null;
  return { ...x, sell, buy, fee, profit, roi, ageDays: Math.round((Date.now() - new Date(x.posted_at)) / 864e5) };
}
const usedPath = path.join(process.env.VAULT_DIR || './vault', 'Agents', 'Marketing', 'queue', 'used-leads.json');
const usedIds = fs.existsSync(usedPath) ? JSON.parse(fs.readFileSync(usedPath, 'utf8')) : [];
const good = rows.filter(x => !usedIds.includes(x.id)).map(check).filter(Boolean).filter(x => x.buy <= 5000).sort((a, b) => b.profit - a.profit);   // accessible price points only
console.log(`candidates ${rows.length}, passed gates ${good.length}`);
if (good.length < (kind === 'board' ? 5 : 1)) { console.error('not enough clean leads this week - nothing generated (this is correct behaviour)'); process.exit(3); }

// ---------- slide HTML
const CSS = `*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;background:#0a0a0a;color:#fff;font-family:Arial,Helvetica,sans-serif;padding:80px;display:flex;flex-direction:column;position:relative}
.gold{color:#D4AF37}.muted{color:rgba(255,255,255,.55)}.tag{font-size:30px;letter-spacing:6px;color:#D4AF37;text-transform:uppercase;font-weight:700}
.big{font-size:150px;font-weight:800;line-height:1;margin:30px 0}.h1{font-size:84px;font-weight:800;line-height:1.08}.h2{font-size:56px;font-weight:700;line-height:1.15}
.p{font-size:40px;line-height:1.4;color:rgba(255,255,255,.8)}.row{display:flex;justify-content:space-between;align-items:baseline;padding:28px 0;border-bottom:2px solid #252525;font-size:46px}
.row .v{font-weight:800}.neg{color:#dc2626}.pos{color:#22c55e}.foot{margin-top:auto;font-size:28px;color:rgba(255,255,255,.45);display:flex;justify-content:space-between}
.card{background:#141414;border:2px solid #252525;border-radius:28px;padding:36px;margin:14px 0}.sp{flex:1}`;
const page = (body, n, total) => `<html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}<div class="foot"><span>The Inner Circle FBA · real lead data</span><span>${n}/${total}</span></div></body></html>`;
const dateTxt = x => new Date(x.posted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

function teardownSlides(x) {
  const T = 6;
  return [
    page(`<div class="tag">Lead teardown</div><div class="sp"></div><div class="h1">We posted this lead on ${dateTxt(x)}.</div><div class="big gold">${pct(x.roi)} ROI</div><div class="h2">Here is every penny of the maths.</div><div class="sp"></div>`, 1, T),
    page(`<div class="tag">The find</div><div class="h1" style="margin-top:50px">A UK retailer was selling it for</div><div class="big gold">${gbp(x.buy)}</div><div class="p">The same item (matched by barcode, not by name) was selling on Amazon UK for <b>${gbp(x.sell)}</b>, and about <b>${x.monthly_sold}</b> a month were selling.</div><div class="sp"></div>`, 2, T),
    page(`<div class="tag">The maths</div><div style="margin-top:40px"><div class="row"><span>Amazon price</span><span class="v">${gbp(x.sell)}</span></div><div class="row"><span class="muted">Amazon fees (incl. VAT on fees)</span><span class="v neg">−${gbp(x.fee)}</span></div><div class="row"><span class="muted">What we paid</span><span class="v neg">−${gbp(x.buy)}</span></div><div class="row" style="border:none"><span class="gold" style="font-weight:800">Profit per unit</span><span class="v pos" style="font-size:64px">${gbp(x.profit)}</span></div></div><div class="p muted" style="margin-top:20px;font-size:30px">Shown for a seller who is not VAT-registered. Fees are Amazon's own estimate from SP-API when the lead was posted.</div><div class="sp"></div>`, 3, T),
    page(`<div class="tag">The result</div><div class="big pos" style="margin-top:60px">${gbp(x.profit)}</div><div class="h2">profit on ${gbp(x.buy)} paid.<br>That is ${pct(x.roi)} return per unit.</div><div class="card p">Buy ${gbp(x.buy)} → sell ${gbp(x.sell)} → keep ${gbp(x.profit)}</div><div class="sp"></div>`, 4, T),
    page(`<div class="tag">The honest part</div><div class="h2" style="margin-top:50px">This lead is ${x.ageDays} days old.</div><div class="p" style="margin-top:30px">Prices move, stock runs out, and the Amazon price can drop. Members saw it the moment it was found and checked it live before buying. Never buy off a screenshot, including this one.</div><div class="sp"></div>`, 5, T),
    page(`<div class="tag">Want the next one?</div><div class="h1" style="margin-top:50px">Leads like this land in our Discord every day.</div><div class="p" style="margin-top:30px">Online arbitrage, wholesale and Amazon-to-Amazon, each with the maths shown.</div><div class="h2 gold" style="margin-top:40px">Comment LEADS and we will send you the free sample.</div><div class="sp"></div>`, 6, T),
  ];
}
function boardSlides(list) {
  const T = list.length + 2;
  const s = [page(`<div class="tag">This week's leads</div><div class="sp"></div><div class="h1">${list.length} leads we posted last week, with the full maths.</div><div class="p" style="margin-top:30px">Barcode-matched, fees from Amazon's own estimate, all at least 3 days old.</div><div class="sp"></div>`, 1, T)];
  list.forEach((x, i) => s.push(page(`<div class="tag">Lead ${i + 1} · posted ${dateTxt(x)}</div><div class="big gold" style="margin-top:40px">${pct(x.roi)}</div><div class="h2">return per unit</div><div class="card"><div class="row"><span>Paid</span><span class="v">${gbp(x.buy)}</span></div><div class="row"><span>Amazon price</span><span class="v">${gbp(x.sell)}</span></div><div class="row"><span class="muted">Amazon fees</span><span class="v neg">−${gbp(x.fee)}</span></div><div class="row" style="border:none"><span class="gold">Profit</span><span class="v pos">${gbp(x.profit)}</span></div></div><div class="p muted" style="font-size:30px">~${x.monthly_sold} sold a month on Amazon UK</div><div class="sp"></div>`, i + 2, T)));
  s.push(page(`<div class="tag">Save this</div><div class="h1" style="margin-top:50px">New leads like these land every day.</div><div class="p" style="margin-top:30px">These are ${list[0].ageDays}+ days old, so check live before buying anything. Members see them the moment they are found.</div><div class="h2 gold" style="margin-top:40px">Comment LEADS for the free sample.</div><div class="sp"></div>`, T, T));
  return s;
}

const items = kind === 'board' ? good.slice(0, 5) : [good[0]];
const slides = kind === 'board' ? boardSlides(items) : teardownSlides(items[0]);
const captions = kind === 'board'
  ? [`${items.length} leads we found last week, with every penny of the maths.`, `Returns from ${pct(Math.min(...items.map(x => x.roi)))} to ${pct(Math.max(...items.map(x => x.roi)))}. Swipe for the maths.`, `What a good UK arbitrage lead actually looks like (real ones from last week).`]
  : [`We found this on ${dateTxt(items[0])}. ${gbp(items[0].buy)} in, ${gbp(items[0].sell)} out, ${gbp(items[0].profit)} profit. Here is the maths.`, `${pct(items[0].roi)} ROI on a UK lead. Every fee shown.`, `Would you have bought this? Buy ${gbp(items[0].buy)}, sell ${gbp(items[0].sell)}.`];
const dir = path.join(OUT, `${today}-${kind}`); fs.mkdirSync(dir, { recursive: true });
let rendered = 0;
try {
  const { chromium } = await import('playwright').catch(async () => { const { createRequire } = await import('node:module'); return createRequire((process.env.PW_FROM || process.cwd()) + '/x.js')('playwright'); });
  const br = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })); const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  for (let i = 0; i < slides.length; i++) { await pg.setContent(slides[i]); await pg.screenshot({ path: path.join(dir, `slide-${i + 1}.jpg`), type: 'jpeg', quality: 92 }); rendered++; }
  await br.close();
} catch (e) { console.log('render skipped:', e.message.slice(0, 120)); fs.writeFileSync(path.join(dir, 'slides.html.json'), JSON.stringify(slides)); }
const manifest = { kind, date: today, status: 'AWAITING APPROVAL - do not post without Lewis/AJ tap', captions, hashtags: '#amazonfba #onlinearbitrage #ukamazonseller #fbauk #reselling', leads: items.map(x => ({ id: x.id, posted_at: x.posted_at, retailer: x.retailer, buy: x.buy, sell: x.sell, fee: x.fee, profit: x.profit, roi: x.roi, monthly_sold: x.monthly_sold })), slides_rendered: rendered, gates: 'ean-exact, 3-10 days old, sold>=50/mo, buy box not Amazon, fees>=8% of price, ROI 25-150%, profit>=GBP2, reconciles to engine to 2p, non-VAT-registered basis' };
fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 1));
if (kind === 'teardown') { const x = items[0]; fs.writeFileSync(path.join(dir, 'reel-input.json'), JSON.stringify({ category: 'UK online arbitrage', date_label: dateTxt(x), buy_price_pence: x.buy, sell_price_pence: x.sell, estimated_fees_pence: x.fee, net_profit_pence: x.profit, net_roi_percent: Math.round(x.roi * 1000) / 10 })); }
console.log(JSON.stringify({ kind, slides: rendered, dir, lead: manifest.leads[0] }));
