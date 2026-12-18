# bajaj-tvs notes (checked 2026-12)

Counts: 17 found (manual BD 3 bikes, manual IN 14 bikes), 0 coupon, 0 owner-reports, 6 not found.
All 17 are kind "manual"; every PDF was downloaded and read (text, plus page images where the table columns were ambiguous).

## Reading conventions
- Bajaj tables: columns are Servicing, 500-750, 4500-5000, 9500-10000, 14500..., every 5000 km. "R" cadence read per row (e.g. "R every 15,000 km" remarks used when printed). Paid services: every 5000 km or 120 days (stated in the Free Service Guidelines). `days:120` is only set on items done at every paid service (chain, chain tension, valve where every service, pads).
- Free services (Bajaj): 500-750 km/30-45 d, 4500-5000/240 d, 9500-10000/360 d (printed table, verified on NS125, N160, N250, Platina, CT100, Avenger, 135 LS; NS160 table is an image I did not open, warranty text confirms the 120-day rule).
- TVS tables: km and months both printed ("whichever occurs earlier"); months x30 (12 months = 365).
- Spark plug: only filled where the manual prints a replace interval.

## Per bike
Bajaj, BD distributor manual (region BD):
- bajaj-pulsar-150: found, BD manual "150-td.pdf" (Pulsar 150 Classic / Twin Disc, carb, undated). Oil 5000 km (text and chart agree). Valve 10000 (C,A at servicing then every second service). No spark plug replace interval, no free-service days in this edition (omitted). Rear shoe check each 5000. Brake fluid "30,000 km or 2 years". Oldish edition; the IN BS VI 150 manual (cdn pulsar_150_sd_om.pdf) gives oil 10000 km on 20W50/BGO and FI, so intervals differ by generation; BD one used because BD manual preferred and the db lists this bike as carb.
- bajaj-discover-110 / bajaj-discover-125: found, BD manual "discover/110.pdf", which names both 110 and 125 (125 uses 20W50). CONFLICT inside manual: oil text says replace "1st service then every 10,000 km", but the chart row marks R at every 5000 km service. I used 5000 (conservative). Spark plug R appears only at one far column (unclear), omitted. Air filter R every 15000, valve C,A every service, brake fluid 30000 km / 2 years.

Bajaj, Indian manuals (region IN):
- bajaj-platina-100 and bajaj-platina-110-h: found, Platina 100/110 BS VI manual, Doc 71120243 Rev 01 Jul 2025. Oil 10000 (Bajaj 10000 oil, BGO 10W30). 110 H (H-gear) not named separately, manual covers "Platina 110 BS VI". Carb vs FI: BS VI manual; BD bikes may differ slightly.
- bajaj-ct100: found, CT 100/110 BS VI Rev 04 Mar 2021. BD CT100 ES is a drum/drum carb bike; oil 10000 km on BGO 10W30.
- bajaj-pulsar-ns125: found, NS125 BS VI Rev 06 Jan 2026. Manual is the FI bike; db lists BD NS125 as carb, intervals may differ. Valve 15000 (C,A at 1st service, 14500, 29500...), air filter ("viscous filter") 20000, oil filter 10000, brake fluid 30000.
- bajaj-pulsar-ns160: found, NS160 single-channel Rev 01 Jul 2025 (same engine as the FI ABS bike). Valve 15000.
- bajaj-pulsar-n160: found, N160 Twin Disc Rev 06 Jan 2026 (db bike is Dual Channel ABS = twin disc). Valve row has a single isolated C,A in the 1st page and is unreadable as a repeat, so valveClearance omitted.
- bajaj-pulsar-n250: found, N250 Rev 05 Jan 2026. Valve omitted for same reason.
- bajaj-avenger-160: found, Avenger 160 Street Rev 08 Jan 2026. Oil 10000, valve 10000, brake fluid 30000, front pads + rear shoes inspected each service.
- bajaj-pulsar-135-ls: found, Pulsar 135 LS BS IV edition (bajajauto.com/pdf served from cdn.bajajauto.com/pdf/pulsar_135.pdf). Old generation vs current BD stock; oil 10000.

TVS (region IN, tvsmotor.com; no BD-specific manuals exist on bangladesh.tvsmotor.com, which is a Latin-America template site):
- tvs-apache-rtr-160-4v: found, "RTR 160 4V with Ride Mode Connected Cluster" (Before-April-2025 folder). Oil 6000 km/6 months (TRU4 10W30 synthetic), tappet I&A every 6000, spark plug 12000 km or 1 year, brake fluid 21000 km or 2 years, chain C/L/A every 3000 km/3 months. 5 free services (1,3,6,9,12 months).
- tvs-apache-rtr-160-2v: found, "RTR 160 2V" manual (older generation than the Refresh/X-Connect; not the exact edition). Same schedule; the 2V edition prints no brake fluid interval (omitted).
- tvs-raider-125: found, "TVS Raider" (Before-April-2025). 3 free services (750-1000 km/30-45 d, 6000 km/6 mo, 12000 km/12 mo). Chain C,L,A every 6000 km (manual also tells riders to lube every 500 km). Brake fluid 21000 km/2 yr (disc version).
- tvs-radeon: found, "TVS Radeon" (Before-April-2025). Brake fluid and pad rows apply to disc version only; db bike is drum, so omitted.
- tvs-ntorq-125: found, "Ntorq Non-Connected cluster" (Before-April-2025). Oil 6000 km/8 months, belt+rollers 24000 km, 4 free services at 2/4/8/12 months.

## Not found
- bajaj-ct100-old (2000s-2010s): only modern BS IV/VI CT100/110 manuals are official; generation mismatch, omitted.
- bajaj-boxer: only third-party copies (manualslib/manualshive); official global.globalbajaj.com PDF resolves to a web page, no table readable.
- bajaj-discover-135: no official manual online; Discover 100/125 manual does not name 135.
- bajaj-pulsar-f250: no official F250 PDF found; the N250 manual does not name F250 (manualshive copy is bot-blocked), so not borrowed.
- tvs-metro-plus: no official TVS manual (Star City+ manual does not name Metro Plus; banglamotor.net file labelled Metro Plus is actually Star City+). manuals.online/manualshive copies blocked.
- tvs-stryker-125: no official TVS manual online; only third-party copies (2015 Rev 0) that were blocked to me.

## Popular in BD but missing from the 104 (not added)
Bajaj: bajajauto.com/en-bd/bikes (fetched 2026-12) lists CT 100 ES, Discover 110 Disc, Discover 125 Disc, Platina 100 ES, Platina 110 H, Pulsar 150 SD / SD ABS / TD / TD ABS, F250, N160 (DC ABS / single seat / TD / base), N250, NS125. All models are in bikes.json; only trim variants (Pulsar 150 SD ABS/TD, N160 TD/single-seat) are split out in the site but not in the db. No missing Bajaj model found. (NS160 is in the db but not on the BD site list.)
TVS (listed on deshibiker.com/tvs-bike-price-in-bangladesh, prices BDT, fetched 2026-12; bikebd.com TVS pages agree on RTR 160 4V variants):
- TVS XL 100 Comfort (103,900)
- TVS Metro ES/ELS (114,900), Metro RE 110 drum/disc (124,999 / 131,999) (db has "Metro Plus", distinct names; check)
- TVS Rockz 125 (153,999)
- TVS Wego (164,999)
- TVS Max 125 (144,900 / 127,999)
- TVS Apache RTR 125 LC (no price listed)
- Apache RTR 4V Fi ABS (274,900) and 4V ABS carb (247,900) exist as variants alongside the two RTR 160 4V db rows
- Upcoming/estimated only (not yet selling): Apache RTR 200 4V, RTR 310, Ronin 225.
