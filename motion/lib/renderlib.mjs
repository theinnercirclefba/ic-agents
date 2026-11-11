// Shared plumbing for the automated renderers (render-checkup / render-free-lead /
// render-recap). Contract (motion-post.js): node render-<name>.mjs <input.json> <out.mp4>
// exit 0 rendered · 2 REFUSED (validation failed, no file left) · 1 error.
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_CAPTION_SOURCE = 'C:/Users/lhull/OneDrive/Desktop/claude code/inner-circle-ads/daily-checkup.js';

export const isCount = (v) => typeof v === 'number' && Number.isInteger(v) && v >= 0;

export const refuse = (tag, msgs) => {
  console.error(`[${tag}] REFUSED — not rendering:`);
  for (const m of [].concat(msgs)) console.error('  ✗ ' + m);
  console.error('Numbers that fail validation are never published. No video produced.');
  process.exit(2);
};

/** Parse argv; delete any existing output FIRST so a refusal never leaves a stale video. */
export const setup = (tag) => {
  const args = process.argv.slice(2);
  const [jsonPath, outArg] = args.filter((a) => !a.startsWith('--'));
  if (!jsonPath || !outArg) {
    console.error(`usage: node render-${tag}.mjs <input.json> <out.mp4> [--theme dark|light] [--blur]`);
    process.exit(1);
  }
  const outPath = path.resolve(outArg);
  if (fs.existsSync(outPath)) fs.rmSync(outPath);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  } catch (e) {
    refuse(tag, `could not read ${jsonPath}: ${e.message}`);
  }
  const opt = (n) => {
    const i = args.indexOf(n);
    return i >= 0 ? args[i + 1] : undefined;
  };
  return { args, data, outPath, opt };
};

/** Price + CTA from the caption line in daily-checkup.js ("£29.99/mo. Link in bio.") — never hardcoded. */
export const priceFromCaption = (tag, src = DEFAULT_CAPTION_SOURCE) => {
  let text = '';
  try {
    text = fs.readFileSync(src, 'utf8');
  } catch {
    refuse(tag, `could not read caption source ${src}`);
  }
  const body = text.slice(text.indexOf('function buildCaption'));
  const m = body.match(/`(£[\d.,]+\s*\/\s*\w+)\.\s*([^`]*?)\.?`/);
  if (!m) refuse(tag, `could not find a "£X/mo. <CTA>." line in buildCaption() of ${src}`);
  return { price: m[1].replace(/\s+/g, ''), cta: m[2].trim() };
};

/**
 * End-card CTA for value posts. `--cta free` (DEFAULT): free-lead card, no price,
 * nothing read from the caption source. `--cta price`: the old £/mo card, price +
 * CTA text read from daily-checkup.js's caption (refuses if it can't find one).
 * `--cta-text "…"` overrides the button text in either mode.
 */
export const ctaFromArgs = (tag, opt) => {
  const mode = opt('--cta') || 'free';
  if (mode !== 'free' && mode !== 'price') refuse(tag, `--cta must be "free" or "price" (got "${mode}")`);
  if (mode === 'free') return { ctaMode: 'free', cta: opt('--cta-text') || 'Link in bio →', price: undefined };
  const { price, cta } = priceFromCaption(tag, opt('--caption-source'));
  return { ctaMode: 'price', price, cta: opt('--cta-text') || cta };
};

/** Render to a temp file, then rename into place (no partial file at outPath on failure). */
export const renderTo = async (tag, id, inputProps, outPath) => {
  const tmp = outPath.replace(/\.mp4$/i, '') + `.rendering-${process.pid}.mp4`;
  try {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.tsx') });
    const composition = await selectComposition({ serveUrl, id, inputProps });
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 18,
      pixelFormat: 'yuv420p',
      inputProps,
      outputLocation: tmp,
      concurrency: Number(process.env.RENDER_CONCURRENCY || 4),
      timeoutInMilliseconds: 120000,
    });
    fs.renameSync(tmp, outPath);
    console.log(`[${tag}] ✓ ${outPath}`);
  } catch (e) {
    if (fs.existsSync(tmp)) fs.rmSync(tmp);
    console.error(`[${tag}] render failed: ` + (e?.message || e));
    process.exit(1);
  }
};
