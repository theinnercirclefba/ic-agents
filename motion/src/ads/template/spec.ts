// Ad spec — edit JSON in ads/specs/<id>.json to "change them here and there".
// The template (AdTemplate.tsx) turns a spec into a film: a list of scenes, each
// with its own length and the seam it EXITS on (the next scene enters on the
// same seam — the vector law). Headlines use markup: _serif accent_, *gold*.
// (An optional `accent` field wraps that word in _..._ for you.)

export type SeamName = 'none' | 'curveLeft' | 'curveUp' | 'zoom' | 'inverse' | 'rack' | 'whip';

/** Screen ids (see screens.tsx). */
export type ScreenId =
  | 'retailer'
  | 'retailer2'
  | 'retailer3'
  | 'check'
  | 'profit'
  | 'leadDetail'
  | 'discord'
  | 'inventory'
  | 'ungate'
  | 'finder'
  | 'q4'
  | 'spreadsheet'
  | 'profitTracker'
  | 'companion'
  | 'catalogue'
  | 'reverse'
  | 'brand';

export type Headline = { text: string; accent?: string; tallText?: string };

export type Station = {
  screen: ScreenId;
  headline: Headline;
  /** frames this station is held (the glide to the next adds 24). Last station: until the scene ends. */
  hold?: number;
  /** gold box drawn around a region of the screen (1280x800 screen coords), `at` = frames after arrival */
  highlight?: { x: number; y: number; w: number; h: number; at?: number };
  /** camera pushes in while this station holds */
  push?: { scale: number; from: number; to: number };
  /** oversized cursor clicks the lead page's Buy button; `at` = frames after arrival */
  cursorBuy?: { at: number };
};

export type Scene =
  | { kind: 'hook'; frames: number; exit?: SeamName; backdrop?: 'floor' | 'crossout' | 'none' }
  | { kind: 'strip'; frames: number; exit?: SeamName; eyebrow?: string; stations: Station[] }
  | { kind: 'carousel'; frames: number; exit?: SeamName; headline: Headline; subline?: string; screens: ScreenId[] }
  | { kind: 'crossout'; frames: number; exit?: SeamName; headline: Headline; reasons: string[] }
  | {
      kind: 'hero';
      frames: number;
      exit?: SeamName;
      eyebrow?: string;
      screen: ScreenId;
      beats: { at: number; headline: Headline }[];
      highlights?: { x: number; y: number; w: number; h: number; at: number; until?: number }[];
      push?: { scale: number; from: number; to: number; focus?: [number, number] };
      toast?: { at: number; title: string; body: string };
    }
  | {
      kind: 'feePeel';
      frames: number;
      exit?: SeamName;
      eyebrow?: string;
      headline: Headline;
      sale: number; // pence
      lines: { label: string; pence: number; note?: string }[]; // deductions (positive numbers), optional one-line explanation
      step?: number; // frames between lines (default 13)
      buy: number; // pence
      footnote: string;
    }
  | {
      kind: 'morph';
      frames: number;
      exit?: SeamName;
      from: ScreenId;
      to: ScreenId[];
      beats: { at: number; headline: Headline }[];
    }
  | { kind: 'offer'; frames: number; exit?: SeamName }
  | { kind: 'countHook'; frames: number; exit?: SeamName; total: number; eyebrow: string; line: string; accent: string }
  | { kind: 'feed'; frames: number; exit?: SeamName; headline: Headline }
  | { kind: 'lanes'; frames: number; exit?: SeamName; headline: Headline; lanes: { label: string; value: number }[] }
  | { kind: 'brandEnd'; frames: number; exit?: SeamName }
  // FLYDRATE scene family (src/ads/flydrate/scenes.tsx) — theme 'flydrate'
  | { kind: 'fdRitual'; frames: number; exit?: SeamName }
  | { kind: 'fdOpen'; frames: number; exit?: SeamName; line: string[]; crackAt?: number }
  | { kind: 'fdChips'; frames: number; exit?: SeamName; eyebrow?: string; chips: string[]; step?: number }
  | { kind: 'fdClose'; frames: number; exit?: SeamName; line: string[] }
  | { kind: 'fdEnd'; frames: number; exit?: SeamName; lines: string[]; url: string }
  // ABOVE THE WEATHER brand film (src/ads/flydrate/atw.tsx)
  | { kind: 'atwShot'; frames: number; exit?: SeamName; src: string; media: 'image' | 'video'; card?: string[]; sub?: string; push?: [number, number]; flare?: boolean; pos?: 'bl' | 'c' | 'r'; startFrom?: number; focusX?: number }
  | { kind: 'atwEnd'; frames: number; exit?: SeamName; lines: string[]; url: string }
  | import('./Walkthrough').WalkScene;

export type Offer = {
  price: string; // "£49.99"
  was: string; // "£69.99"
  until: string; // "31 Dec"
  url: string; // "theinnercirclefba.com/q4"
  cta: string; // "Lock in £49.99/mo →"
  label: string; // "Q4 FOUNDING PRICE"
};

export type Cue = { at: number; sfx: 'whoosh' | 'tick' | 'cash_hit' | 'stamp' | 'ding' | 'bass_drop' | 'can_open'; vol?: number };

export type AdSpec = {
  id: string;
  title?: string;
  theme: 'light' | 'dark' | 'flydrate';
  format: 'tall' | 'wide';
  /** Hook variants: { A: { lines, tallLines? }, B: {...} }. `strike`: fdRitual strikes through words ending in "?" */
  hooks: Record<string, { lines: string[]; tallLines?: string[]; strike?: boolean }>;
  scenes: Scene[];
  offer?: Offer;
  cues?: Cue[];
  /** music file under inner-circle-ads (build-ad.mjs mixes it in) */
  /** track id ("162", "724", "471", "744", "474"), "auto" (rotation, lib/music.mjs) or an explicit
   *  { file, volume, beats? }. Missing = "162". build-ad resolves it and snaps seams to the track's beats. */
  music?: string | { id?: string; file: string; volume: number; beats?: string };
  caption?: Record<string, string>;
};

export const DEFAULT_OFFER: Offer = {
  price: '£49.99',
  was: '£69.99',
  until: '31 Dec',
  url: 'theinnercirclefba.com/q4',
  cta: 'Lock in £49.99/mo →',
  label: 'Q4 FOUNDING PRICE',
};

/** Apply the `accent` helper: wrap that word/phrase in _..._ if it isn't already marked up. */
export const markup = (h: Headline, tall: boolean): string[] => {
  let t = tall && h.tallText ? h.tallText : h.text;
  if (h.accent && !t.includes('_')) t = t.replace(h.accent, `_${h.accent}_`);
  return t.split('\n');
};
