// Illustrative deals shared by the UI recreations, so numbers agree across
// scenes. These are EXAMPLE figures (made-up products, made-up ASINs, generic
// "UK retailer"). The arithmetic is real (15% referral fee + an FBA fee), but
// nothing here is a claim about results. Keep "Example" on screen wherever
// they appear, and never pair them with "per day" / "members earn" copy.
export type Deal = {
  title: string;
  asin: string;
  buy: number;
  sell: number;
  referral: number;
  fbaFee: number;
  profit: number;
  roi: number;
  vatProfit?: number;
  vatRoi?: number;
  rank: string;
  category?: string;
  monthlySold?: string;
  offers?: number;
};

/** Q4 leads ad (Ad #1): retailer → Amazon lead. */
export const LEAD: Deal = {
  title: 'LED Fairy Lights, 200 bulbs',
  asin: 'B0EXAMPLE2',
  buy: 13.45, // retailer price
  sell: 29.99, // Amazon Buy Box
  referral: 4.5, // 15% of 29.99
  fbaFee: 3.65,
  profit: 8.39, // 29.99 − 4.50 − 3.65 − 13.45
  roi: 62, // 8.39 / 13.45 = 62.4%
  rank: '1,840',
  category: 'Home & Kitchen',
};

/** Archived A2A ad. */
export const DEAL = {
  title: 'Digital Kitchen Scale, 5kg',
  asin: 'B0EXAMPLE1',
  buy: 14.99,
  sell: 27.5,
  referral: 4.13, // 15% of sell
  fbaFee: 3.07,
  profit: 5.31, // non-VAT: 27.50 − 4.13 − 3.07 − 14.99
  roi: 35, // 5.31 / 14.99
  vatProfit: 4.43, // all figures ex-VAT
  vatRoi: 35,
  rank: '2,140',
  monthlySold: '300+',
  offers: 6,
} as const satisfies Deal;

export const gbp = (n: number) => '£' + n.toFixed(2);
