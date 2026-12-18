# yamaha-suzuki notes (checkedAt 2026-12)

Counts: 17 bikes filled. 12 Yamaha = kind "coupon" (official Yamaha Motor India service page), 5 Suzuki = kind "manual" (Suzuki Philippines owner's manuals, region PH). owner-reports: 0. Not found: 12.

## Yamaha (kind coupon, region IN)
Source: https://www.yamaha-motor-india.com/service-schedule.html. The page is JS-driven; data come from POST endpoints on the same site:
`service-ajaxrequest.html` (productname, type) gives free-service km/day windows and the "paid service every X km or Y days" rule;
`service-getservicechecklist.html` (product_id, service_no) gives the per-service checklist with the few explicit "Every N km / N years" items.
No PDF owner's manual for these models is on yamaha-motor-india.com (the site's "Owner's Manual" page 404s for me).
Caveats that apply to all Yamaha entries:
- oilChange = the site's paid-service rule (km or days from previous service, whichever first). The checklist lists "Engine oil: Change" but the per-service tick marks are not machine-readable, so this is inferred from the service cadence, not an explicit "oil every N km" line. FZS V4 / FZ-X / FZS-FI rows do show "Every 3000 km" beside Engine oil.
- oilFilter omitted everywhere (no interval stated). Items only added when the checklist gives "Every N km/years".
- Chain 500 km = "check slack / adjust and lubricate every 500 km and after washing/rain".
- minKm = maxKm in freeServices (page gives only the validity limit per free service).
- The URL is the page, not a PDF; the figures are visible after choosing the model in the page's dropdown (internal ids: fzsfiv4, fzx, fzs-fi, fazer-fi, saluto, fz25, r15v3, r15v4, mt15bs6, xsr155, aerox, ray-zr125fi-hybrid).
- Indian market data; BD bikes are ACI-distributed same models, but BD warranty/free-service terms may differ.
Per bike:
- yamaha-fzs-fi-v4 (page id fzsfiv4): free 1000/4000/7000/10000 km, 30/150/270/390 d; paid 3000 km/120 d; air filter 16000; plug replace 13000; brake fluid 2 yr.
- yamaha-fz-x (fzx): same figures as FZS V4.
- yamaha-fzs-v2-dd (page id fzs-fi, FZ-S FI): only free services + paid 3000/120. Medium confidence that "fzs-fi" is the V2.0 generation.
- yamaha-fazer-fi-v2 (fazer-fi): free 1000/3000/6000/9000/12000/15000 km; paid 3000/100 d.
- yamaha-saluto-125 (saluto): free 1000/4000/8000/12000; paid 3000/100 d.
- yamaha-fz25 (fz25): free 1000/5000/10000 (60/180/360 d); paid 5000 km/180 d.
- yamaha-r15-v3 (r15v3, Indian): free 1000/4000/7000/10000/13000; paid 3000/90 d.
- yamaha-r15-v4, yamaha-mt-15-v2 (mt15bs6), yamaha-xsr155: free 1000/5000/9000/13000 (30/150/270/390 d); paid 4000/120 d; air filter 17000; plug 17000; coolant 2 yr; brake fluid 2 yr.
- yamaha-aerox-155 (aerox): free as FZS V4; paid 3000/120; air filter 16000; plug 13000; valves check 6000; V-belt 25000; coolant 2 yr; brake fluid 2 yr. No engine-oil figure stated, so oilChange omitted.
- yamaha-ray-zr-125 (ray-zr125fi-hybrid): engine oil change "6000 km after initial 1000 km and every 6000 km thereafter" (oil level check every 3000 km); air filter 16000; valves 6000; V-belt 24000; brake fluid 2 yr (disc). Plug interval not stated, omitted. Final-drive oil 12000 km has no key, skipped.

## Suzuki (kind manual, region PH, Suzuki Philippines hosted owner's manuals; I downloaded and read the PDF charts)
- GIXXER-150.pdf (GSX150FZA / GSX150RL / GSX150FRL, includes a Fuel Injection model): chart p.6-4. Oil + filter R every 4000 km/4 mo (first at 1000); air cleaner "Replace every 12,000 km"; plug "Replace every 8,000 km"; valve clearance I each 4000; chain "Clean and lubricate every 1000 km", chain I each 4000; brake fluid "Replace every 2 years"; brakes, clutch/throttle cable play I each 4000. Used for suzuki-gixxer-fi-abs and suzuki-gixxer-sf-fi-abs (manual names both RL and FRL; PH calls it 150cc, same engine as India/BD Gixxer 155 but not stated in the manual; ABS not covered).
- GIXXER-250FSF.pdf (cover says GSX250RL/RLX): chart p.6-4/6-5. Oil + filter R every 4000 km/4 mo; air cleaner replace every 15000; plug replace every 10000; valve I each 4000; chain lube every 1000; brake fluid replace every 2 years. Used for suzuki-gixxer-sf-250 (file name is "250FSF") and, by assumption, suzuki-gixxer-250: the manual cover does not say which of RL/RLX is naked vs SF, the chart has no body-specific rows. Medium confidence for the naked.
- DS250-V-Strom-250SX.pdf ("DS250 EXPORT OM", pages are images; chart read visually on PDF p.98, printed 3-6): columns 2/12/24/36 months = 1000/5000/10000/15000 km. Oil R at every column so 5000 km/12 mo; filter R at 1000 and 10000 only so 10000 km/24 mo; air cleaner R only at 15000 (36 mo); plug R at 10000/24 mo; valve I each; brake fluid "Replace every 2 years". Not Indian-market but same bike.
- Suzuki warranty in the manual is 24 months/20,000 km (PH); not used for freeServices (PH terms, not BD).

## Not found (omitted)
suzuki-hayate-ep, suzuki-gsx-125, suzuki-gixxer-monotone (carb; the GSX150 manual is the FI one, so left out), suzuki-gsx-r150 (manual exists on manualslib.com/manual/1610242 but it 403s for me; not verified), suzuki-access-125 (Suzuki India CDN only has the TFT/Ride Connect app manual, no maintenance chart; the PH Burgman Street manual is model UB125 and does not name Access), suzuki-ax100, yamaha-rx100, yamaha-rx-115, yamaha-rd350, yamaha-libero, yamaha-crux, yamaha-ybr125 (Yamaha India Libero G5/Crux/YBR125 manuals exist on manualmachine.com/manualslib.com, but both block automated fetches (403), and they are third-party hosts; chart not read).

## Popular in BD but missing from the 104 (not added)
- Yamaha FZS Fi Hybrid, BDT 3,49,500 on https://www.motorcyclebd.com/yamaha (May 2026); also on Yamaha India's range.
- Yamaha XTZ 125: https://www.bikebd.com/price/yamaha-xtz-125/color
- Yamaha YBA-125 Enticer: https://www.bikebd.com/price/yamaha-yba-125-enticer (expected price, check it is on sale)
- Yamaha XSR/MT-15 V2 Monster Edition (27 Nov 2026 CBU launch by ACI): https://www.dhakatribune.com/business/425986/yamaha-launches-xsr-mt-15-v2-monster-edition-in (a variant of existing entries)
- Suzuki Avenis 125: https://www.bikebd.com/ev/suzuki-avenis-125 (page marks the 190,000 BDT as expected)
- Suzuki Gixxer SF FI Disc: https://www.bikebd.com/ev/suzuki-gixxer-sf-fi-disc (319,950 BDT, Dec 2026; may overlap the existing SF FI ABS)
Yamaha distributor: ACI Motors. Prices in these snippets are inconsistent across pages; verify before adding.
