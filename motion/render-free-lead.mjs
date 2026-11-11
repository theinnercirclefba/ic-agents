#!/usr/bin/env node
/**
 * Free Lead Breakdown reel (1080x1920, 12s) from one free-lead-queue entry.
 *   node render-free-lead.mjs <input.json> <out.mp4> [--theme dark|light] [--blur]
 * End card: --cta free (default, free-lead CTA, no price) | --cta price (£/mo from daily-checkup.js caption).
 * Exit 0 rendered · 2 REFUSED (no file) · 1 error.
 *
 * REFUSES if any field is missing/non-integer, if sell − buy − fees ≠ net_profit
 * (±1p), or if the ROI doesn't match profit/buy (±0.6pp). Never renders a product
 * name, ASIN or retailer — only the fields below are passed to the composition.
 */
import { ctaFromArgs, isCount, refuse, renderTo, setup } from './lib/renderlib.mjs';
import { feeFloorProblem } from './lib/feefloor.mjs';

const TAG = 'render-free-lead';
const { args, data: d, outPath, opt } = setup(TAG);

const errs = [];
for (const k of ['buy_price_pence', 'sell_price_pence', 'estimated_fees_pence', 'net_profit_pence']) {
  if (!isCount(d?.[k])) errs.push(`${k} missing/invalid (${JSON.stringify(d?.[k])})`);
}
if (typeof d?.net_roi_percent !== 'number' || !Number.isFinite(d.net_roi_percent)) errs.push(`net_roi_percent missing/invalid (${JSON.stringify(d?.net_roi_percent)})`);
if (typeof d?.category !== 'string' || !d.category.trim()) errs.push('category missing');
if (typeof d?.date_label !== 'string' || !d.date_label.trim()) errs.push('date_label missing');
if (!errs.length) {
  const recomputed = d.sell_price_pence - d.buy_price_pence - d.estimated_fees_pence;
  if (Math.abs(recomputed - d.net_profit_pence) > 1) errs.push(`sell − buy − fees = ${recomputed}p ≠ net_profit ${d.net_profit_pence}p`);
  if (d.buy_price_pence === 0) errs.push('buy price is 0');
  else {
    const roi = (d.net_profit_pence / d.buy_price_pence) * 100;
    if (Math.abs(roi - d.net_roi_percent) > 0.6) errs.push(`ROI ${d.net_roi_percent}% ≠ profit/buy ${roi.toFixed(1)}%`);
  }
  if (d.net_profit_pence <= 0) errs.push('profit is not positive — not a showcase lead');
  const floor = feeFloorProblem(d);
  if (floor) errs.push(floor);
}
if (errs.length) refuse(TAG, errs);

const { ctaMode, price, cta } = ctaFromArgs(TAG, opt);
const inputProps = {
  category: d.category,
  dateLabel: d.date_label,
  buy: d.buy_price_pence,
  sell: d.sell_price_pence,
  fees: d.estimated_fees_pence,
  profit: d.net_profit_pence,
  roi: d.net_roi_percent,
  ctaMode,
  price,
  cta,
  theme: opt('--theme') === 'light' ? 'light' : 'dark',
  blur: args.includes('--blur'),
};
console.log(`[${TAG}] ${d.category}: buy ${d.buy_price_pence}p sell ${d.sell_price_pence}p fees ${d.estimated_fees_pence}p → profit ${d.net_profit_pence}p (${d.net_roi_percent}%) · ${ctaMode === 'price' ? price : 'free-lead CTA'} · "${cta}"`);
await renderTo(TAG, 'FreeLeadBreakdown', inputProps, outPath);
