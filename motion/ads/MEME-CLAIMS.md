# Meme formats + free-lead CTA: claims list (2026-10-13)

All six memes are original rebuilds of a FORMAT in the IC kit. There are no third-party clips, film stills or meme images. Every on-screen product, number and screen is ours (example data, or a real gated lead).

## End card (all six memes, plus checkup / free-lead reel / recap / 5 education carousels)

| Claim | Source |
|---|---|
| "Free Amazon UK lead every day" | theinnercirclefba.com/free: "One verified Amazon UK lead a day. Free." (Free Lead of the Day cron, lib/free-daily-lead.ts) |
| "Link in bio →" + theinnercirclefba.com/free | the free-tier landing page |
| Carousel end slide: "No card · Discord sign-in only" | /free: "No card · takes about 30 seconds · Discord sign-in only" |
| Carousel end slide: "One Amazon UK lead a day, posted in our Discord" | /free: "dropped into our Discord once a day for free members" |
| Carousel end slide: "Profit and ROI worked out after Amazon fees" | /free: "Real profit, ROI and sales velocity" |
| Carousel end slide: "Picked from the same feed paying members get" | /free: "Picked from the same feed paying members get" |
| No £ price on value posts | as briefed. Ads, proof, spotlights and tools-tour keep the £49.99 Q4 card. |

We avoid "verified" in our own copy (house rule), even though /free uses it.

## Per meme

**1. POV: calculator** (`meme-pov-calculator`)
- £6.51 profit / 48% ROI / 22% margin are the shared example lead (LED fairy lights): £29.99 sell, £13.45 buy, fees £10.03 = referral 15% £4.50 + FBA (example) £3.65 + 1.5% surcharge £0.05 + 2% DST £0.16 + VAT on fees £1.67. Not VAT-registered.
- Labelled EXAMPLE DATA on screen and in the caption.
- "×40" is the meme's hypothetical. There is no total profit claim and no "you'll make £X".

**2. Nobody / 2am** (`meme-nobody-2am`)
- Chart tiles are generic, unbranded "Price history · 90d" drawings, not Keepa screens.
- The clock is a joke ticker.
- Caption claim: "one Amazon UK lead a day with the profit already worked out" (free tier, per /free).

**3. Expectation vs reality** (`meme-expectation-fees`)
- The same example fee stack, line by line: £29.99 → £6.51.
- Labelled "EXAMPLE · NOT VAT-REGISTERED · FEES VARY".
- The caption says real fees vary by size, weight and category.

**4. Rate my buy** (`meme-rate-my-buy`)
- A REAL lead from inner-circle-ads/data/free-lead-queue.json, picked by build-meme.mjs. To qualify it must:
  - be at least 7 days old;
  - come from the OA feed (has `source_oa_ping_id`), so the 3 hand-seeded July entries are excluded;
  - pass the fee-floor gate (lib/feefloor.mjs);
  - have sell − buy − fees = profit (±1p), and stated ROI = profit ÷ buy (±0.6pp);
  - have ROI ≤120% and buy ≥£3 (outliers look fake).
- It takes the newest qualifying lead.
- Product, retailer and ASIN are never passed to the composition. The on-screen bars are blank placeholders.
- Profit is shown as "after all Amazon fees (est. £X, not VAT-registered)". The fees are the queue's estimate, and the caption says so.
- The caption says prices move, so it may not work today.
- If no lead qualifies, it falls back to the labelled EXAMPLE lead.
- Which lead was used is recorded in `out/memes/meme-rate-my-buy.meta.json` (queue index, posted_at, ping id).

**5. Things FBA sellers say** (`meme-sellers-say`)
- The quotes are jokes from the brief. They make no factual claim. "It's only 15%" = the standard referral rate.

**6. Storytime** (`meme-storytime`)
- PLACEHOLDERS ONLY. It renders as `-PREVIEW` with "[ Lewis: line N ]" and a "NOT FOR POSTING" tag. No caption is written.
- Fill `beats` (and `post.caption` / `post.firstComment`) in ads/memes/meme-storytime.json with Lewis's real lines, then rebuild.

## Audio

- `-nomusic.mp4`: silent audio bed, no music and no SFX (add `--sfx` for the in-house SFX). For a trending sound added in-app.
- `-music.mp4`: Mixkit rotation track (Mixkit Free License) + in-house SFX, loudness-QA'd to about −16 LUFS.
