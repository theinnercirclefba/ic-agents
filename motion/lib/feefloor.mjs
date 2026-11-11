// Fee-floor gate for free-lead data (2026-10-12 fact-check).
//
// free-lead-queue.json's estimated_fees_pence is DERIVED (sell − buy − profit) by
// inner-circle-ads/harvest-free-lead.js, not read from the worker's stored fees,
// and some queued entries come out impossibly low (e.g. £2.22 on a £15.99 sale —
// less than the 15% referral fee alone). Until the source is fixed, refuse any
// lead whose fees are below a conservative floor for the NON-VAT-registered view
// that the profit figure uses:
//   referral   15% of sell (8% when sell ≤ £10 — the lowest common band there)
//   FBA        ≥ £1.83 (smallest fee on Amazon's Feb 2026 rate card, small envelope)
//   ×1.2       VAT on fees (the profit is the non-VAT-registered figure)
// Categories with lower referral bands (5–7%) may be refused unnecessarily —
// refusing is the safe side.
export const FBA_MIN_PENCE = 183;
export const feeFloorPence = (sellPence) => {
  const referral = Math.round(sellPence * (sellPence > 1000 ? 0.15 : 0.08));
  return Math.round((referral + FBA_MIN_PENCE) * 1.2);
};
export const feeFloorProblem = (lead) => {
  const floor = feeFloorPence(lead.sell_price_pence);
  return lead.estimated_fees_pence < floor
    ? `est. fees ${lead.estimated_fees_pence}p are below the fee floor ${floor}p for a ${lead.sell_price_pence}p sale (referral + min FBA + VAT on fees) — fees look under-counted`
    : null;
};
