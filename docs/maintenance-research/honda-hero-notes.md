# honda-hero notes (checked 2026-12)

Result: 17 found (all kind "manual"), 9 not found. Every figure was read from the manual itself (PDF text, or the table image for the Bangla Honda manuals).
JSON: /private/tmp/claude-501/s/350964636209/scratchpad/research/honda-hero.json (built by build-honda-hero.js in the same folder; self-checked against the validate-data.mjs rules).

## General conventions used
- Hero paid-service tables have columns every 3000 km / "Next 90" days. Inspect items (pads, shoes, valve clearance) are marked at every column, so I used km 3000 / days 90. Valve clearance "I, A at every service" is literal; drop `valveClearance` for Hero if 3000 km is too chatty.
- Hero "Next 180"-day free-service windows apply only where the manual labels the columns as free service (Glamour X, Xtreme 125R, 5 free services each). Other BD manuals do not label free services, so no freeServices.
- Brake fluid on Hero/Honda disc bikes: "replace every 2 years" (Hero adds "or 30000 km") -> {km 30000, days 730}; Honda -> {days 730} only.
- Honda BD tables: columns x1000 km = 1,4,8,12,16,20,24 plus an "annual" column. Newer manuals (SP160, X-Blade, Hornet, NX200, Livo) add a months row equal to the km row and say "per odometer or months, whichever first", so days = months x 30 (4 mo = 120 d, 8 = 240, 16 = 480). Shine 100 and SP125 have no months row; only the oil gets days 365 from the annual-replace column.
- Honda drive chain: "inspect + lubricate every 500 km" (Shine 100, CBR150R) or every 1000 km (SP125, Livo, X-Blade, Hornet, NX200) or "500-1000 km" (SP160, used 500). Used for both chain and chainTension.
- Honda brake pad/shoe wear: inspect every 4000 km (6000 km for CBR150R).

## Per bike
| id | status | source | notes |
|---|---|---|---|
| hero-splendor-plus | found, manual BD | Splendor+ Xtec owner's manual, HMCL Niloy (spleplusxtec.pdf) | oil 6000 (top-up 3000), air cleaner C every service, R at 12000/24000, plug R 12000. India Sep 2023 Splendor+ manual agrees (oil 6000, 180 d / 6000 km services, air 18000). |
| hero-hf-deluxe | found, manual BD | hf-deluxe-new-om.pdf | Table shows air cleaner and spark plug R at 12000 and again at 27000 (15000 repeat); I used 12000 (conservative, first occurrence). |
| hero-glamour-x-125 | found, manual BD | Glamour-x.pdf | 5 free services (500-750 km/60 d, then every 3000-3500 km/100 d). Paid: oil 6000, oil paper filter R 12000, plug R 12000, air R 15000. Valve clearance omitted (only listed at 3000 col after free period). |
| hero-xtreme-125r | found, manual IN | 24_xtreme_125r_feb_2024.pdf (India edition, already in sources) | No BD edition found. Same structure as Glamour X. Chain every 1000 km. Valve clearance omitted (only 3000 col). |
| hero-hunk-150r | found, manual BD | hunk_150r_bangladesh_om.pdf | Carbureted. Oil 6000, air 15000, plug R 12000, chain 1000. Also exists as design-bd/maintenance-tips-pdf/hunk-150r.pdf (same table). |
| hero-thriller-160r-4v | found, manual BD | Thriller 160R 4V_Owner's Manual.pdf | OIL CAVEAT: table lists Hero 4T plus every 6000 km AND Hero Xotic+ (long-life) every 12000 km. I used 6000 (standard oil); change to 12000 only if the owner uses Xotic+. Header sentence says "paid service within 90 days or 6000 km" but columns are every 3000 km / 90 d; used the columns. |
| hero-xpulse-200-4v | found, manual BD | Xpulse_200_4V_OM.pdf | Oil 12000 km (single figure, note 3). Chain every 700 km. Header says paid service within 180 d / 6000 km while columns are 3000/90; used columns for inspect items. |
| hero-karizma-xmr-210 | found, manual BD | Karizma XMR_Owner's Manual.pdf | Oil + filter R 12000, air R 12000, plug R 12000, valve 12000, coolant 2 yr / 24000 km, brake fluid 2 yr / 30000 km, chain 1000 km. Paid service 180 d / 6000 km (pad inspect 6000/180). A separate official BD one-page chart (design-bd/maintenance-tips-pdf/XMR%20210_Maintenance%20Schedule.pdf) matches. |
| hero-xoom-125r | found, manual BD | Xoom_125R FI.pdf | Oil 6000, air 15000 (note: viscous element, inspect at 12000), plug R 12000, drive belt R 24000, brake fluid 2 yr/30000 km. Final-drive oil (10000 km / 1 yr) has no allowed key, omitted. |
| honda-shine-100 | found, manual BD | Bangladesh Honda Shine100_2025.pdf (Bangla) | oil 4000 km or annual; oil filter R 8000; air R 16000; plug R 8000; valve I 4000. |
| honda-sp125 | found, manual BD | SP125_2026.pdf (Bangla) | Same cadence as Shine; brake fluid 2 years; chain 1000 km. |
| honda-livo-110 | found, manual BD | Livo.pdf (Bangla, scanned pages) | Text states: service every 4000 km or within 4 months. Oil 4000/120 d. |
| honda-sp160 | found, manual BD | SP160.pdf (Bangla) | Oil 4000/120 d, air 16000, plug 8000, valve 4000, chain 500-1000 km. |
| honda-x-blade-160 | found, manual BD | XBLADE_FI.pdf (Bangla) | same table as Hornet. |
| honda-hornet-2-0 | found, manual BD | HORNET_2.0.pdf (Bangla) | same table as X-Blade/NX200. |
| honda-nx200 | found, manual BD | NX200.pdf (Bangla) | same table. |
| honda-cbr150r | found, manual PH | Honda Philippines CBR150R 32K45B000 (2016 edition, hondamotopub) | Not a BD/ID edition; same K45 model code as the Indonesian CBR150R. Oil 6000 km or annual, air 18000, plug R 12000, valve I 24000, coolant 3 years, brake fluid 2 years, chain 500 km. URL not yet in bikes.json sources, so addSources carries it. |
| honda-dio | NOT FOUND | - | honda2wheelersindia.com manual PDFs are served by a JS app and not fetchable; no Dio manual on bdhonda.com. |
| honda-dream-110 | NOT FOUND | - | bdhonda.com has no Dream manual; only third-party mirrors (manualshive, blocked). |
| honda-cg125, hero-honda-cbz, honda-benly-125, honda-cdi-h100s, honda-cd80, honda-super-cub | NOT FOUND | - | no official manual found. |
| honda-rebel-250 | NOT FOUND | - | Honda US owner's manual PDF is 403; third-party mirrors only. |

## Popular in BD but missing from the 104
Source: bikebd.com price list for Hero (https://www.bikebd.com/brand/hero) and Honda (https://www.bikebd.com/brand/honda), fetched 2026-12, plus Hero BD design-bd service PDFs.
Hero models on sale and absent from bikes.json:
- Hero Xtreme 160R 4V (BDT 252,500), Hero Xtreme 250R (BDT 390,000)
- Hero Passion Xpro Xtec / Passion Xpro i3S / Drum (BDT 125,000-159,000); BD service chart exists: design-bd/maintenance-tips-pdf/passion-xpro.pdf
- Hero Ignitor 125 Techno / Xtec (BDT 152,000); BD chart: design-bd/maintenance-tips-pdf/ignitor-125.pdf
- Hero Glamour BS4 i3S (BDT 150,000); BD chart: design-bd/maintenance-tips-pdf/glamour-bs4.pdf
- Hero Maestro Edge 110 Xtec (BDT 178,000), Hero Xoom 110 Xtec (BDT 190,000), Hero Pleasure Refresh (BDT 166,000)
- Variants (not separate models): Xpulse 200 4V Pro (BDT 365,000), Thriller 160R Refresh, Hunk 150R Xtec / Dual Disc / Glossy variants, Splendor+ Xtec / Xtec 2.0 / Sports / i3s IBS.
Honda models on sale and absent:
- Honda Activa 125 Fi (BDT 225,000)
- Variants: Shine 100 DX (BDT 117,000), SP160 single disc (BDT 199,000)
- Honda XR 300L listed as "price upcoming" (not on sale yet).
