// Daily Checkup data contract + the refusal rule, shared by the composition and
// render-checkup.mjs's validation (keep the two in step).
//
// SAFETY RULE (from daily-checkup.js, 2026-08-27 lesson): a failed count must
// never be published as a number. Every lane must be a finite integer ≥ 0
// (null/undefined/NaN = a failed count → refuse), the total must be > 0, and it
// must equal the sum of the lanes. If anything is off, we REFUSE to render.

export type CheckupJson = {
  day: string;
  oa: number | null;
  va?: number | null;
  wholesale: number | null;
  a2a: number | null;
  eu: number | null;
  total: number | null;
};

export type Lane = { label: string; value: number; note?: string };

export type CheckupProps = {
  day: string;
  total: number;
  lanes: Lane[];
  /** Only for ctaMode 'price': e.g. "£29.99/mo" — taken from daily-checkup.js's caption, never hardcoded. */
  price?: string;
  /** e.g. "Link in bio →" */
  cta: string;
  /** 'free' (default): free-lead CTA, no price. 'price': the £/mo card (needs price). */
  ctaMode?: 'free' | 'price';
  theme?: 'dark' | 'light';
  blur?: boolean;
  /** Bake the in-house SFX bed in (default true). */
  sfx?: boolean;
};

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** Returns a list of problems; empty = safe to publish. */
export const validateCheckup = (d: Partial<CheckupJson> | null | undefined): string[] => {
  const errs: string[] = [];
  if (!d || typeof d !== 'object') return ['no checkup data'];
  for (const k of ['oa', 'wholesale', 'a2a', 'eu', 'total'] as const) {
    if (!isCount(d[k])) errs.push(`${k} is not a valid count (${JSON.stringify(d[k])}) — a failed count must never be shown as a number`);
  }
  if (d.va !== undefined && d.va !== null && !isCount(d.va)) errs.push(`va is not a valid count (${JSON.stringify(d.va)})`);
  if (errs.length) return errs;
  if (d.total === 0) errs.push('total is 0 — feed down or token lost access; not a marketing post');
  const sum = (d.oa as number) + (d.wholesale as number) + (d.a2a as number) + (d.eu as number);
  if (sum !== d.total) errs.push(`total ${d.total} ≠ sum of lanes ${sum}`);
  if (typeof d.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.day)) errs.push(`day is missing/invalid (${JSON.stringify(d.day)})`);
  return errs;
};

/** Lane labels — the same wording the live template + caption use. */
export const lanesFrom = (d: CheckupJson): Lane[] => [
  { label: 'Online arbitrage', value: d.oa as number, note: d.va ? `${d.va} of those via our VA` : undefined },
  { label: 'Wholesale', value: d.wholesale as number },
  { label: 'Amazon-to-Amazon flips', value: d.a2a as number },
  { label: 'EU → UK arbitrage', value: d.eu as number },
];

export const SAMPLE_PROPS: CheckupProps = {
  day: '2026-10-11',
  total: 182,
  lanes: lanesFrom({ day: '2026-10-11', oa: 42, va: 0, wholesale: 3, a2a: 131, eu: 6, total: 182 }),
  ctaMode: 'free',
  cta: 'Link in bio →',
  theme: 'dark',
  blur: true,
};
