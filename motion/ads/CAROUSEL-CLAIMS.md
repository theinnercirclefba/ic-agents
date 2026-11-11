# Carousel claims: check before re-enabling the rotation

Rendered by `node render-carousel.mjs <slug>` into `inner-circle-ads/assets/carousels/<slug>/slide-N.png` (2160×2700),
caption entries in `data/carousel-captions.json` (backed up to `.bak-<stamp>` before every write).
New slugs only (`vat-cheatsheet-v2`, `fba-mistakes-v2`, …): the old `vat-cheatsheet` / `fba-mistakes` folders and captions are untouched.
Every carousel's last slide is the offer, read live from `inner-circle-website/lib/checkout-products.ts` (tools-q4): £49.99/mo,
£69.99 public, new members until 31 Dec, theinnercirclefba.com/q4. No income claims, no lead-volume claims, no repricer.

## 1. weekly-numbers (DATA, 8 slides)
| Claim | Source |
|---|---|
| Week total and per-lane totals (OA, wholesale, A2A, EU→UK), % share, day-by-day columns, best day | `inner-circle-ads/data/checkup-history.json`, last 7 complete days. REFUSES if any day is missing, any count invalid, a day's total ≠ its lanes, or the week total is 0 |
| "Counted, not claimed." / "message counts from the lead channels members see in Discord" / "If any channel can't be counted, we don't post the numbers at all." | daily-checkup.js counting method and its abort rule |
| Offer slide bullets: daily leads OA·RA·A2A·Wholesale; verified against live Amazon data; tool suite + Ungate DB | tools-q4 highlights. **Confirm leads post daily** |

## 2. lead-autopsy (DATA, 6 slides)
| Claim | Source |
|---|---|
| 3 leads: category, buy, sell, est. fees, profit, ROI; "AN OLD LEAD · <posted date>"; product hidden | `data/free-lead-queue.json` entries that are 7+ days old, have no `carousel_used_at`, and whose maths reconciles (sell − buy − fees = profit ±1p). REFUSES if fewer than 3 |
| "We only post leads after they've aged, with the product hidden. Members get them while they're live." | How the free-lead feed is built (aged and redacted) |
| Note | The sample did NOT mark leads used. Run with `--mark` in production to write `carousel_used_at` (queue file backed up first) |
| Flag | Some queue entries' `estimated_fees_pence` look low for the sale price (e.g. £2.22 on £15.99, which is under the 15% referral fee alone). Shown exactly as the data has it, labelled "Est. fees". Worth checking at source |

## 3. fee-breakdown (7 slides)
| Claim | Source |
|---|---|
| Referral 15% in most categories; some differ | IC code fallback 15% (lib/fees-cache.ts); real calc uses live per-ASIN SP-API fees |
| FBA fee set by size tier and weight; example rates £1.86 / £2.15 / £2.75 / £3.05 / £3.45 with size limits | `lib/fba-fee-estimator.ts:56-67` (2024-25 table in IC's estimator). Slide says "Rates change; check Amazon's current fee schedule" |
| Digital services fee 2% on top of referral + FBA | `lib/catalog-scanner.ts:1272-1278` |
| Amazon charges VAT on its fees; registered sellers can usually reclaim it | Amazon Seller Forums (News_Amazon): "VAT will be charged on your Amazon fees… In the majority of cases… recover" (sellercentral.amazon.co.uk/seller-forums/discussions/t/fe8e800e-…) |
| £20 example → £4.60 true profit, 58% ROI (not VAT-registered, small parcel) | Computed: 2000 − 300 − 305 − 12 − 123 − 800 = 460p; 460/800 = 57.5% |
| VAT-registered: charge VAT on sales, pay HMRC the difference | gov.uk/how-vat-works |

## 4. vat-cheatsheet-v2 (10 slides): every line verified on GOV.UK / Amazon (Oct 2026)
| Slide claim | Source |
|---|---|
| Register if taxable turnover in the last 12 months goes over £90,000; within 30 days of the end of that month; or if you expect to pass £90,000 in the next 30 days alone | https://www.gov.uk/register-for-vat |
| You can choose to register below the threshold | https://www.gov.uk/register-for-vat |
| Below £88,000 you can ask HMRC to cancel (not automatic) | https://www.gov.uk/register-for-vat/cancel-your-registration |
| Charge VAT on sales, record VAT on purchases, pay the difference; HMRC will usually repay if you paid more | https://www.gov.uk/how-vat-works |
| Rates 20 / 5 / 0%; zero rate includes most food and children's clothes | https://www.gov.uk/vat-rates |
| Amazon told UK-established sellers it would charge VAT on fees from 1 Aug 2024; in most cases recoverable; Amazon suggests a tax adviser | Amazon Seller Forums (News_Amazon) post above |
| Flat Rate Scheme: ≤ £150,000 VAT turnover; fixed % of VAT-inclusive turnover; generally no reclaim except certain capital assets > £2,000; % depends on trade, e.g. 7.5% general retail; limited cost traders 16.5% | https://www.gov.uk/vat-flat-rate-scheme , /how-much-you-pay |
| Postponed VAT accounting: declare and recover import VAT on the same return | https://www.gov.uk/guidance/check-when-you-can-account-for-import-vat-on-your-vat-return |
| Marketplace rules target overseas sellers (UK-located goods; consignments ≤ £135) | https://www.gov.uk/guidance/vat-and-overseas-goods-sold-to-customers-in-the-uk-using-online-marketplaces |
| VAT-registered businesses should be signed up to MTD and keep digital records | https://www.gov.uk/vat-record-keeping |
| Keep VAT records for at least 6 years (HMRC may allow less) | VAT Notice 700/21 (seen via search extract; re-check the live page) |
| Cut from v1 as unverifiable/wrong | "£4-per-unit lie" maths, "Sourcly" comparison, blanket "7.5% flat rate", "since April 2022" date, "4 hours of HMRC reading" |
| Cover says "Not tax advice" | |

## 5. fba-mistakes-v2 (9 slides)
Practical guidance, no numbers or claims about results: fees, eligibility/gating, price spikes, VAT consistency, seller count / Amazon on
the listing, test small first, record-keeping ("VAT records must be kept for years": see the 6-year source above). Offer bullets
as weekly-numbers.

## 6. tools-tour (10 slides): 8 tools, no repricer, no counts
| Tool | Claim | Source (inner-circle-website) |
|---|---|---|
| Profit Tracker | Sales + fees from Seller Central; you add COG; profit + ROI per product; restock alerts | app/dashboard/profit-tracker/client.tsx; lib/sp-api/sync.ts |
| Inventory Tracker | Log orders / CSV / Discord /win; spend by source; cost per unit; aged stock flagged | app/dashboard/inventory/client.tsx:254-275, 361-372, 404-435, 720-725 |
| Catalogue Scanner | Upload CSV/Excel/PDF with ASIN or EAN + buy price; live profit, ROI, sales per line; eligibility when the account is connected | app/catalog-scanner/upload-form.tsx:950-957; lib/catalog-scanner.ts |
| Product Finder | Filter by rank, Buy Box, FBA sellers, sales, reviews; six presets refreshed daily; 90-day trends. **No profit/ROI claimed** | app/dashboard/product-finder/client.tsx; lib/product-finder.ts:53-148 |
| Reverse ASIN Search | Searches UK retailers for the same product; matched by barcode, title, image; estimated profit per match. **No retailer count** (the app shows 3 conflicting numbers) | app/dashboard/reverse-search/client.tsx; lib/reverse-search/matcher.ts |
| Brand Analyzer | Top 100 listings for a brand; rank, est. sales, FBA sellers, Buy Box; your eligibility | lib/brand-analyzer.ts:70; brand-search-view.tsx:403-412 |
| Chrome Companion | Panel on Amazon UK product pages; profit, ROI, est. sales, BSR, fees itemised; eligibility for your account; Reverse Search | chrome-extension/content-amazon.js |
| UK Ungate Database | Route per ASIN (auto / invoice 10 or 100 / closed); confidence from SP-API checks + member votes; Apply-on-Amazon link; "Not a guarantee" | ungate_entries schema; app/ungate-database/page.tsx |
Screens are look-alike recreations with example data (EXAMPLE DATA tag). Brands/retailers are fictional.

## 7. q4-checklist (8 slides)
| Claim | Source |
|---|---|
| 28 Oct 2026 Black Friday Week inbound deadline (Amazon-optimised splits); 18 Nov 2026 BFW deal submission deadline; festive peak fulfilment fee 15 Oct 2026 – 14 Jan 2027 | Amazon Seller Forums, News_Amazon, "Peak season 2026: Inventory dates, peak fees, deal cutoffs and promotions": https://sellercentral.amazon.co.uk/seller-forums/discussions/t/d8c34b0b-86ed-4aec-9b0a-8be6eabb8fb0 (UK figures). **Re-open on publish day**; slide + caption say "check for updates" |
| "Amazon says its fulfilment centres prioritise receiving stock in September and October" | Same post |
| Not included (no Amazon 2026 source found) | Christmas last-receive date, peak storage fee dates, holiday returns window |
| Other checks (eligibility, price history, plan for January) | General guidance, no claims |

## 8. oa-vs-wholesale-vs-a2a (7 slides)
Definitions and trade-offs, general guidance with no figures. Offer: "Daily leads: OA · RA · A2A · Wholesale" (tools-q4 highlights).


---

## 2026-10-12 fact-check fixes
- **fee-breakdown**: slide 2 adds the 1.5% fuel & logistics surcharge (Amazon UK, from 17 Apr 2026). Slide 3 has NO £ amounts now: "Size tier and weight set the FBA fee", with the 5 tier size limits (Standard parcel 45×34×26 cm, 11.9 kg replaces "Medium parcel 9 kg") + "check Amazon's current FBA rate card (Feb 2026)". Slide 4 example = **£4.54 / 57%**. Caption updated.
- **weekly-numbers**: slide 1 = "Leads posted in the Inner Circle Discord lead channels last week (message counts), lane by lane." Offer bullet = "Lead channels: OA · A2A · Wholesale · EU → UK" (RA dropped: not counted in the checkup lanes). Caption names the four lanes.
- **tools-tour** (rendered `--no-install` for review, since it's live): Product Finder bullet → "on each result you open"; Reverse Search screen example now £6.51 / 48% (shared fee stack).
- **lead-autopsy**: CUT. The renderer now also refuses leads under a fee floor (lib/feefloor.mjs): (referral 15% [8% ≤ £10] + £1.83 min FBA) × 1.2. Currently 0 queue entries pass all checks (entries 0–2 fail the floor; entries 3–39 have no category).
