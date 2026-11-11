# On-screen claims: Ads 02–06 (check before queuing)

Applies to every ad:
- **Offer end card**: "Q4 FOUNDING PRICE", £69.99 → £49.99/mo, "£69.99 public price", "new members until 31 Dec",
  "Lock in £49.99/mo →", theinnercirclefba.com/q4, the tilted Q4 page ("Leads + Tools, £49.99 a month.", "Daily leads
  verified against live Amazon data, the member tool suite and the UK Ungate Database."). **Source:** read at build
  time from `inner-circle-website/lib/checkout-products.ts` ('tools-q4': firstPaymentGBP 49.99, savings tooltip £69.99,
  tagline "until 31 December 2026") + app/q4/page.tsx.
- **Example data**: every product, ASIN (B0EXAMPLE…/B0EXMPL…), retailer (Northgate Home, *.example), brand and
  number on a screen is illustrative. Every screen carries an "EXAMPLE DATA" tag, and eyebrows say EXAMPLE.
- **Not claimed anywhere**: income/earnings, lead volumes ("150+ a day" etc.), member counts, brand counts, repricer.
- **Discord channel names** (where shown): #oa-leads, #a2a-leads, #wholesale-leads, #price-drop-leads, #eu-2-uk-a2a (real server list, corrected 2026-10-12).

## Ad02 Keepa fatigue (18.4s)
| On screen | Type | Source / note |
|---|---|---|
| Hook A "Still scrolling Keepa all day?" / B "Hours on Keepa. Nothing to buy." | Framing | Names Keepa as the familiar alternative; no Keepa UI or branding is shown (charts are generic "Price history · 90d") |
| "Most charts are dead ends." + 12 charts crossed out: No margin / Gated / Too slow / Price tanked / Amazon on it | Framing | Generic, no figure |
| "A lead lands in Discord." + toast "New lead · #oa-leads — LED Fairy Lights · £8.39 profit · 62% ROI (example)" | Product + **illustrative** | Leads post to Discord channels (daily-checkup.js counts them there). The lead is an example |
| "Checked against live Amazon." | Product claim | Checkout copy "verified against live Amazon data" |
| "Profit worked out for you." + profit calculator (£8.39 / 62% / 28%) | Product + illustrative | Same example maths as Ad01 |

## Ad03 Fees eat margin (17.9s)
| On screen | Type | Source / note |
|---|---|---|
| Hook A "That £20 sale isn't £20." / B "Amazon fees ate your profit?" | Framing | |
| £20.00 sale → Referral fee (15%) −£3.00 · FBA fee (small parcel) −£3.05 · Digital services fee −£0.12 · VAT on fees (20%) −£1.23 · Your buy cost −£8.00 → **True profit £4.60, ROI 58%** | **Illustrative**, real fee logic | Fee logic from the IC repo: 15% referral fallback (lib/fees-cache.ts), small-parcel FBA £3.05 (lib/fba-fee-estimator.ts, 2024-25 table), DSF 2% of referral+FBA (lib/catalog-scanner.ts), VAT on fees for non-VAT-registered sellers ×1.2 (lib/profit-calc.ts). Footnote on screen: "Illustrative · not VAT-registered · real fees vary by product, size and category" |
| "Worked out on every lead." + profit calculator | Product claim | **Confirm every lead shows profit/ROI** (the A2A embed does: Profit/ROI fields in lib/scanner/run.ts; confirm OA/wholesale feeds too) |

## Ad04 What should I buy? (16.3s)
Same flow and claims as Ad01 (retailer → live check → profit → Buy; example lead £13.45 → £29.99, £8.39, 62% ROI), without
the tool carousel. Hooks: A "Don't know what to buy?" / B "Your next buy, already checked." **Confirm** the lead check covers
title/image match, Buy Box price, sales rank, referral+FBA fees, profit/ROI (as Ad01).

## Ad05 Tools not spreadsheets (16.3s)
| On screen | Type | Source / note |
|---|---|---|
| Hook A "Still tracking stock in spreadsheets?" / B "Your FBA business, one dashboard." | Framing | |
| Messy spreadsheet (#REF!, #VALUE!) → "Formulas break. #REF! everywhere." | Framing | Fictional spreadsheet |
| "Swap it for real tools." → Profit Tracker + Inventory Tracker screens; "Profit and stock, one place." | Product claim + illustrative screens | Both tools are in the tools-q4 highlights. Screens rebuilt 2026-10-12 to the real layouts: Inventory Tracker = buy-side ledger (no days-of-cover/reorder columns); Profit Tracker = period tiles, equation, per-ASIN table, restock alerts. Example numbers, no "synced" claim |
| "+ the full tool suite." + names: Profit Tracker · Inventory Tracker · Catalogue Scanner · Product Finder · Reverse ASIN Search · Brand Analyzer · Chrome Companion · UK Ungate Database | Product claim | tools-q4 highlights. **No repricer.** No "8 tools" count |

## Ad06 Ungating (15.5s)
Checked against the real product (inner-circle-website: `ungate_entries` schema, app/ungate-database/page.tsx):
| On screen | Type | Source / note |
|---|---|---|
| Hook A "Gated on the brands that sell?" / B "Which brands can you actually sell?" | Framing | |
| "Which ASINs auto-ungate? / need an invoice? / are closed?" over the database table | Product claim | Real route values: Auto-ungate / Invoice 10 (any) / Invoice 10 / Invoice 100 / Closed (page.tsx:296-315) |
| Columns ASIN · Brand · Category · Route · Confidence · Votes · "Apply on Amazon" | Product claim | Real fields: ungate_type, confidence (high/med/low), member 👍 votes, Apply-on-Amazon deep link (page.tsx:366). **No supplier column**, because the real entry has none |
| "Member-verified ASINs for Amazon UK ungating" (small screen subtitle, the real page's own copy) / headline "Checked. Rated. Then apply." | Product claim | Subtitle = real page copy (page.tsx:17). Headline softened 2026-10-12: most rows are mined automatically (SP-API eligibility checks), with confidence from checks + member votes, so the headline no longer says "member-verified" |
| "Not a guarantee — Amazon's rules change. Always verify in Seller Central." (on screen, highlighted) | Disclaimer | Real page disclaimer (page.tsx:336-341) |
| Never claimed | | That it gets anyone ungated; a supplier for each brand; any brand/ASIN count |
| Example rows | Illustrative | Fictional brands (Lumiere Home, Northwind Toys…) and ASINs B0EXMPL101–107 |

Separate flag for the site owner: checkout copy says "1,000+ brands, the approved supplier for each, and exactly what the invoice
needs to show". The schema doesn't support "approved supplier for each" / "what the invoice needs to show", and the live count is
~100k ASINs / ~24k brands.

---

# Spotlights (Tuesday 13:00), 16.0s each except the fee explainer (15.7s)

Tool facts checked against inner-circle-website (2026-10-12 research; file refs in the session notes).
Screens are look-alike recreations of the real pages with example data and an EXAMPLE DATA tag.

## spot-inventory-tracker
| On screen | Source / note |
|---|---|
| "Every buy, one ledger." / "Log every buy." + "+ Add order" | Real page is the buy-side ledger: add order, CSV import, Discord /win (app/dashboard/inventory/client.tsx:254-275, 361-367) |
| "Spend by source." + OA · RA · Wholesale · A2A cards | "This month by source" cards (client.tsx:404-435) |
| "Cost per unit, worked out." + Avg COG column | "We compute COG per unit and ex-VAT cost automatically" (client.tsx:372); Master inventory column Avg COG |
| "Spot aged stock." + 📅 Aged 60d+ filter | Master flags: aged = last bought 60+ days ago (client.tsx:720-725) |
| NOT claimed | Days of cover / reorder alerts (not on this page), shipment tracking (not live) |

## spot-profit-tracker
| On screen | Source / note |
|---|---|
| "Every sale, every fee." + period tiles Today → Last month | Real tiles: Today, Yesterday, Month to date, This month (forecast), Last month (DashboardTiles.tsx:6) |
| "Minus what Amazon takes." + "Sales − Amazon takes − Your costs = Gross profit" | Real equation hero (client.tsx:1615-1636). Sales + fees pulled via SP-API (lib/sp-api/sync.ts) |
| "Profit per product." + ROI column | Per-ASIN table: Product, Sold, Revenue, Your cost, Profit, ROI (client.tsx:1157-1170) |
| "Before you run out." + Restock alerts (days of cover, Critical/Warning/Watch) | Advanced → Restock alerts: days of cover at last-30-day rate, <7/<14/<28d (client.tsx:3050-3084). Shown expanded; it's collapsed by default on the real page |
| Caption says costs are entered by the member | True: COG is member-entered (page.tsx:5); today's figures are estimates, other periods settled |
| NOT claimed | "Real-time" or "fully automatic" profit; reorder-by dates |

## spot-chrome-companion
| On screen | Source / note |
|---|---|
| Panel on an Amazon UK product page: verdict pill, Profit · ROI · Sales/mo · BSR · Max cost | chrome-extension/content-amazon.js:205-249. Example numbers (profit £8.23 / 61% incl. DST 2%) |
| "Can you sell it?" + "✓ Eligible on your account · Apply for ungating →" | SP-API getListingsRestrictions on the member's own seller account (lib/eligibility.ts). **Needs the seller account connected**: stated in the caption |
| "Every fee, itemised." Referral · FBA · DST 2% · Total | Fee breakdown (content-amazon.js:565-578) |
| "Check other retailers." + 🔍 Reverse Search | Reverse Search button (no retailer count claimed) |
| Caption: members connect via Discord | True (chrome-extension/README.md:22-39). Note: the site's /companion page wrongly says Amazon |
| NOT claimed | "On the Chrome Web Store" (v2.1.0 publication unconfirmed), hazmat checks, number of retailers |

## spot-fee-explainer: "Where your £20 sale actually goes"
Same fee logic and numbers as Ad03 (illustrative, small parcel, not VAT-registered): referral 15% £3.00, FBA £3.05, DST £0.12,
VAT on fees £1.23, stock £8.00 → £4.60 true profit, 58% ROI. Each line carries a one-line explanation (a % of the sale price, 15% in most
categories / pick, pack & delivery, set by size & weight / 2% on top of referral + FBA / if you're not VAT-registered). Caption repeats
"works the fees out on every lead": **confirm** (same as Ad03).


---

## 2026-10-12 fact-check fixes (report: inner-circle-ads/reports/content-factcheck-2026-10-12.md)

**Fee stack used by every example now** (non-VAT-registered seller): referral 15% · FBA fulfilment (example) · **fuel & logistics
surcharge 1.5% of FBA (Amazon UK, from 17 Apr 2026, Seller Forums cb3452e9…)** · digital services fee 2% of referral+FBA+surcharge ·
VAT 20% on all fees. One helper (`feeStack` in src/screens/IcScreens.tsx), each line rounded to the penny.

| Example | Old | New |
|---|---|---|
| £20 sale, small parcel, £8 stock (Ad03, spot-fee-explainer, fee-breakdown) | £4.60 / 58% | 2000 − 300 − 305 − 5 − 12 − 124 − 800 = **£4.54 / 57%** (fees £7.46) |
| LED Fairy Lights £13.45 → £29.99, FBA £3.65 (Ad01, 02, 04, 05, 06 screens + captions; Discord embed, Profit Calculator, Lead page, Reverse Search) | £8.39 / 62% / 28% margin (omitted DST, surcharge, VAT on fees) | 2999 − 450 − 365 − 5 − 16 − 167 − 1345 = **£6.51 / 48% ROI / 22% margin** |
| Wooden Advent Calendar £12.00 → £24.99, FBA £3.40 | £5.84 / 49% | **£4.18 / 35%** |
| Kids' Art Set £9.50 → £19.99, FBA £2.95 | £4.54 / 48% | **£3.16 / 33%** |

The FBA line is now labelled "FBA fee (example)". Footnotes say real fees vary by product, size and weight.
Unchanged (passed, already live): spot-profit-tracker (Profit Tracker month view) and spot-chrome-companion (its panel example, profit £8.23 incl. DST).
