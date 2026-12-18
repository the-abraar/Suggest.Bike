# Group `others` notes

Counts: manual 4 (RE Classic, Meteor, Hunter, Bullet) / coupon 0 / owner-reports 0 / not found 22.

## Found (all kind "manual")
- royal-enfield-classic-350: BD manual "All New Classic 350 / Signals 350" dual-channel ABS (periodic chart p.85-90). Air-oil cooled, so no coolant item. Edition date not printed in the text I read.
- royal-enfield-meteor-350: BD manual excerpt (2 large pages: periodic chart + warranty), Part No. RAM01383/A, edition 30 Oct 2025.
- royal-enfield-hunter-350: India BS VI Hunter 350 dual channel manual (no BD Hunter manual URL found; URL guess returned 404). Same table as Classic. Chain: "clean, lubricate every 500 km" (others 1,000 km).
- royal-enfield-bullet-350: "Rest of the World" manual RAM00767/A, 8 Mar 2024, Euro V (no BD manual found). Contains no free-service record table, so no freeServices. Warranty text differs (36 months, no km cap).
- Mapping used (identical on all four): oil replace every 10,000 km/12 mo (R at 10k,20k..; I at 5k,15k); oil filter R every 10,000/12 mo; air filter: C at 5k, R at 10k,20k.. so replace 10,000/12 mo (paper element, clean every 5,000 not recorded); spark plug C&A at 10k,30k,50k and R at 20k,40k, so replace 20,000/24 mo (column positions confirmed with pdftotext -bbox on Classic; Meteor/Hunter/Bullet use identical row layout); tappets I&A 10,000/12 mo; chain clean+lube 1,000 km, "adjust every 5,000 km" -> chainTension; brake fluid R at 20k,40k = 20,000/24 mo (inspect at other steps); brake pads front & rear inspect 5,000/6 mo (frontDiscPads); throttle cable "adjust every 5,000 km" -> throttleCables (adjust, not replace).
- Not used: clutch cable (adjust every 1,000 km), fork oil R 20k/40k, fuel filter R 30k, throttle body clean 10,000/12 mo (no allowed key). Rear pads omitted: no rear-drum key applies, rear is disc.
- freeServices: manual gives single points (500 km/45 days, 5,000/6 mo, 10,000/12 mo, 15,000/18 mo), not windows; I encoded minKm = maxKm (validator allows). Labour free only. 18 months = 540 days, 6 months = 180 (30-day convention).
- Oil caveat: manual uses the same 10,000 km figure regardless of oil brand; check level every 1,000 km.

## Not found
- ktm-duke-125, ktm-rc-125: KTM manuals located only on ktmshop.se (HTTP 403 to fetch tools) and ktm.com service-times PDF (coarse: 7,500 km/12 mo then 15,000 km/24 mo for 125 Duke/RC 125 family, no per-item intervals; EU, not BD/IN). Not enough for items; did not guess. Lead: manualslib/ktmshop 2021 125 Duke manual 3214316en.
- aprilia-sxr-160: official India BS VI manual exists at https://www.apriliaindia.com/safer-internet-day/assets/pdfs/Aprilia-SXR-Owners-Manual_2Q000467_BSVI.pdf but it returned 403 to automated fetch. Not read. A human can download it. (SXR 160 reported discontinued in India, Aug 2026.)
- vespa-vxl-125: no India owner's manual PDF located (only EU S/GTS manuals; different bikes). Zigwheels only says first service 250-750 km.
- haojue-dr160: no Haojue manual. Suzuki Philippines publishes a DR160 maintenance schedule (https://mc.suzuki.com.ph/wp-content/uploads/2026/04/DR160-Maintenance-Schedule.pdf: engine oil R every 3,000 km/4 mo steps shown 1k/3k/6k/9k/12k, spark plug R every 10,000 km, air filter clean 3k/12k, brake fluid replace every 2 yr) but it never names Haojue, so under the brief it cannot be shared. Same-bike lead only, not used.
- haojue-ka135, haojue-tr150, runner-bullet-100-v2, runner-knight-rider-v2, runner-bolt-165r, lifan-* (kpr-165r-efi, kpt-150-4v, k19, glint-100), gpx-demon-gr165r, gpx-demon-gr165rr, zontes-zt155-u, walton-takyon-* (3), revoo-c32-y, revoo-a12-s: no manual or coupon found. Only owner anecdotes (e.g. oil every ~1,000 km on Lifan/Haojue) and spec-aggregator numbers, not trustworthy enough. Zontes ZT155-U service manual is listed on manualslib but its table was not readable.

## Popular in BD but missing from the 104
Weak evidence only (searches returned few BD price lists for these brands):
- KTM: bikebd.com/brand/ktm lists RC 125 and RC 125 European Edition (BDT 525,000 / 635,000, page dated Jan 2026). The brand page may list other KTM models (Duke 200/250/390) not in bikes.json; not verified.
- Royal Enfield: bikebd.com/brand/royal-enfield exists; model list not verified here (e.g. Classic 350 variants, Hunter 350 non-ABS, Bullet 350 beyond the 4 present).
- Haojue DR160 and Lifan KPR 165R carb variant are sold per bikebd.com (https://www.bikebd.com/price/haojue-dr160/specifications, https://bikebd.com/price/lifan-kpr-165r-carburetor/specifications); Lifan KPR 165R carburetor version is a separate entry absent from bikes.json (only the EFI is present).
