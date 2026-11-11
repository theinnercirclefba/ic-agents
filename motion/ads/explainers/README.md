# The Inner Circle Explains: episode format

Render: `node render-explainer.mjs ads/explainers/<ep>.json out/explainers/<ep>.mp4`
- Exit 0 rendered · 2 refused (nothing written) · 1 error.
- Contact sheet: `node tools/explainer-sheet.mjs ads/explainers/<ep>.json out/explainers/<ep>-sheet.png`

```jsonc
{
  "id": "a2a-explained",
  "number": 1,                       // → "THE INNER CIRCLE EXPLAINS · #01"
  "title": "A2A, explained in 40 seconds",   // text before the first ", " is the big word on the title card
  "hookLine": "Buy low on Amazon, sell when it recovers.",
  "voiceFile": "voice.mp3",          // relative to this JSON (or to ic-motion)
  "wordTimings": "timings.json",     // ElevenLabs alignment: inline object or path
  "beats": [
    { "at": 0, "scene": "titleCard" },
    { "at": 7, "scene": "definition", "content": { ... } },
    { "at": "12.4s", "scene": "flow", "content": { ... } }
  ],
  "cta": "free",
  "music": "auto"                    // optional: track id or "auto" (rotation)
}
```

## Timing

- **`wordTimings`**: the ElevenLabs `with-timestamps` response, or just its `alignment` / `normalized_alignment` object. It must have `characters` plus `character_start_times_seconds` and `character_end_times_seconds`.
  - Words split on whitespace and punctuation stays on the word, so `"price,"` is word N.
- **`at`**: either an integer word index (0-based; the scene starts as that word starts) or a string such as `"12.4s"` for seconds.
  - The first beat must start at 0.
  - Beats must run in order, and each one must last at least 1.2s.
  - The last beat runs until the last word plus 0.4s, then the end card (free-lead CTA, 3.2s) plays.

## Scenes (`content`)

| scene | content |
|---|---|
| `titleCard` | `{ title?, sub? }`. Defaults to the episode title / hookLine. |
| `definition` | `{ term, text, tag? }`. Supports `_serif gold accent_` markup (it can span words). |
| `flow` | `{ title?, steps: [{ label, icon?, sub? }] }`. 3–5 steps. `icon` is any Lucide icon name (e.g. `TrendingDown`, `Calculator`, `Truck`, `PoundSterling`, `Search`, `Package`, `Store`, `Lock`). |
| `compare` | `{ title?, cols: [{ name, pros: [], cons: [] }] }`. 2–3 columns. |
| `maths` | `{ title?, start: { label, pence }, lines: [{ label, pence }], result: { label, pence }, roi?, buyPence?, note? }`. **Refused unless start − Σ lines = result to the penny**, and ROI = result ÷ buyPence (rounded) when given. |
| `mythFact` | `{ myth, fact }` |
| `checklist` | `{ title?, items: [] }`. 1–6 items. |
| `uiShot` | `{ screen, caption?, label? }`. Screen is one of: retailer, retailer2, retailer3, check, profit, leadDetail, discord, inventory, ungate, finder, spreadsheet, profitTracker, companion, catalogue, reverse, brand. There is no q4/price screen, because these are value posts. |
| `statBig` | `{ value, label, countTo?, prefix?, suffix?, eyebrow?, sub? }`. With `countTo` (an integer) it rolls up; otherwise it shows `value`. |

## Opener: always start on `hook`

Lewis, 2026-10-15: the first second has to grab attention, so don't open on a static title card. Use `hook` as beat 0:

```json
{ "at": 0, "scene": "hook", "content": { "word": "A2A", "hookText": "Same product. Same site.
_Two prices._", "buyPence": 1345, "sellPence": 2999, "cues": { "buy": 5, "sell": 11 } } }
```

- **Frame 0 is already mid-action.** There's no fade-in, so the thumbnail is strong.
- **The sequence:**
  - A gold parcel rockets in through light streaks.
  - Flash, camera shake and twin shockwave rings.
  - `word` slams in letter by letter.
  - BUY / SELL tags swing in, joined by a glowing loop. Each tag pulses on its spoken cue.
- **Sound:** render-explainer adds a whoosh and a bass hit on the impact.
- **`hookText`:** a scroll-stopping line at the top. It isn't the voice; it's the tease. `
` breaks the line, and `_accent_` sets it in large gold serif.
- **Tags are optional.** Leave out `buyPence`/`sellPence`/`tags` for a word-only hook. **Refused unless buy < sell.**

## Illustrated worked-example scenes (use these for every step)

Lewis, 2026-10-15: "every step should have an illustrative example". Use these scenes instead of icon lists wherever a step can be **shown**. Every page is our own neutral mock-up, with no marketplace logo, smile, fonts, colours or page chrome. Each phase can be pinned to a spoken word with `content.cues: { phase: <word index | "N.Ns"> }`; without cues it uses an even rhythm.

| scene | content | phases (`cues`) |
|---|---|---|
| `dealPage` | `{ headline?, title, subtitle?, usualPence, nowPence, label? }`. The discount % is computed. **Refused unless now < usual.** | `drop` (the price rolls down; the % badge and strike-through follow) |
| `basket` | `{ headline?, title?, qty (1–99), unitPence, label? }`. The subtotal is computed (qty × unit). | `checkout`, `placed` (the quantity ticks up to qty before `checkout`) |
| `doorstep` | `{ headline?, phases?, arriveText?, labelText?, shipText?, label? }` | `arrive` → `label` → `ship` (parcels at the door → barcode label → glide into the warehouse grid) |
| `prepShip` | same as doorstep, with phases `label`, `ship` by default | `label`, `ship` |
| `saleWaterfall` | `{ from: "feeStack", sellPence, fbaPence, buyPence, fromPence?, saleText?, headline?, label? }` or explicit `{ sale:{label,pence}, fees:[{label,pence}], cost:{label,pence}, profit:{pence}, roi?, margin? }`. **Refused unless sale − fees − cost = profit to the penny**, and ROI = profit ÷ cost and margin = profit ÷ sale when given. `fromPence` adds a "price climbs back" line first. | `sale`, `fees`, `cost`, `profit` |
| `priceCompare` | `{ headline?, title, left:{label?, pence, sub?}, right:{label?, pence, sub?}, note?, label? }`. Retailer vs Amazon cards with a "gap before fees" chip. **Refused unless left < right.** | `left`, `right`, `gap` |
| `shelfScan` | `{ headline?, shelfPence, amazonPence, rank?, eligible?, label? }`. Clearance shelf → a phone scans the barcode → result card (Amazon price, rank, can-sell chip). | `scan`, `result` |
| `priceList` | `{ headline?, supplier?, rows:[{ product, casePack, unitPence }] (2–6), highlight, label? }`. Trade price list; the picked row glows, then "one case = N × £x". | `highlight`, `case` |
| `calendar` | `{ headline?, from:[monthIdx, day], to:[monthIdx, day], fromLabel?, toLabel?, caption?, label? }`. Months run Sep→Feb (index 0 = Sep); the dated window lights up and a parcel travels through it. | `band` |
| `feeBars` | `{ headline?, aLabel?, bLabel?, feesShare?, stockShare?, peakShare? }`. Same sale price, two bars (stock / fees / peak / left over), proportions only and labelled NOT TO SCALE. Use it when an amount isn't verified. | `a`, `b` |

**Captions:** `captionJoin: ["O A."]` shows letters that are spaced out for the voice as one word ("OA.") in the captions.

**Voicing:** `node tools/voice-episode.mjs <script.txt> <outDir>` writes voice.mp3 and alignment.json with George on eleven_v3 (it spends ElevenLabs credits, about 1 per character). Fact-check the script **before** voicing.


- `from: "feeStack"` uses the same UK fee stack as the ads (non-VAT-registered): referral 15% · FBA fee · 1.5% fuel & logistics surcharge · 2% digital services fee · 20% VAT on those fees.
- The default on-screen label is "EXAMPLE · NOT VAT-REGISTERED · FEES VARY".
- Only use fact-checked or labelled-example numbers.

## Trademark rules (hard)

- No Amazon logo, smile arrow, orange "smile" box, Amazon fonts, brand-film pastiche, or "From A to Z" lockup.
- "Amazon" in text is nominative use only.
- Parcels are plain gold, with no marks.
- The title card uses a straight light streak, never a curved swoosh under type.

## Audio

- The voice is the hero. The music bed sits at about 0.12 (track-calibrated) and is sidechain-ducked under the voice.
- There's a soft whoosh on each scene change.
- The whole mix is normalised to −14 LUFS (±1 LU QA), with a −1 dBTP limiter.
- `--no-music` turns the bed off; `--music <id>` forces a track.
