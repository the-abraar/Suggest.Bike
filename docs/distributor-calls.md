# Distributor calls: what to ask

Seven short calls, in this order, to settle what no official page answers. Open `docs/data-needed.html` first and type each answer into the row named in brackets while you are on the phone. At the end press **Download answers** and give `data-answers.json` to the agent.

Numbers were seen on the distributors' own pages on 2026-12-24. If one fails, use the brand's locator in `src/data/dealers.json`.

## Rules

- Write the date and the person's department in the **Note** box. Don't record names or personal numbers.
- Ask for the regular price first, then any offer and its last day. Only the regular price goes in `priceBDT`.
- A showroom's answer is good for price and stock. For a spec, ask them to read it from the brochure or send a photo of it.
- "I don't know" is an answer: pick **Unsure**.

## Opening

> আসসালামু আলাইকুম। আমি suggest.bike ওয়েবসাইট থেকে বলছি। আমরা বাংলাদেশের বাইকের দাম ও তথ্য প্রকাশ করি। আপনাদের কয়েকটা মডেলের তথ্য মিলিয়ে নিতে চাই, দুই-তিন মিনিট লাগবে। কার সাথে কথা বললে ভালো হয়?

For every model below that asks about price or stock:

> [মডেল] কি এখন নতুন বিক্রি হচ্ছে? শোরুমে নিয়মিত দাম কত? এখন কোনো অফার আছে? থাকলে শেষ তারিখ কবে?

Before you hang up:

> ধন্যবাদ। দামের তালিকা বা ব্রোশিওর কি WhatsApp বা ইমেইলে পাঠানো যাবে?

## 1. TVS (due before 1 March 2027)

No sales hotline on `bangladesh.tvsmotor.com`; pick a dealer from its [dealer list](https://bangladesh.tvsmotor.com/en/dealers-location). `othoba.com/tvs`, where the seller "TVS BANGLADESH - RFL" lists bikes, gives an order line: 09613-800800.

- Metro Plus, Radeon, Stryker 125, Apache RTR 160 2V: on sale new, and the price? [`metro-plus-price`, `radeon-price`, `stryker-price`, `apache2v-price`]
- Apache RTR 160 4V ABS: ২,৪৭,৯০০ টাকার বাইকটা কার্বুরেটর, না Fi? অন্যটার দাম কত? [`apache4v-price`]
- টিভিএসের পরিবেশক এখন কি আরএফএল? আগের TVS Auto Bangladesh-এর সার্ভিস সেন্টারগুলো কি চালু আছে? [`tvs-distributor`]
- সারা দেশে শোরুম আর সার্ভিস সেন্টার কয়টা? হটলাইন নম্বর কত? [`tvs-network`, `hotlines`]
- From the brochure: Metro Plus weight; Stryker seat height and tank; Apache 4V top speed. [`metro-plus-weight`, `stryker-seat`, `stryker-tank`, `apache4v-top`]

## 2. Bajaj (Uttara Motors): 09678-333888

- Avenger 160: on sale new, and the price? It is not on Bajaj's Bangladesh model list. [`avenger-onsale`]
- Discover 110: ৪ গিয়ার না ৫ গিয়ার? [`discover110-gears`]
- উত্তরা মোটরস কোন সাল থেকে বাজাজ বিক্রি করছে? [`bajaj-since`]

## 3. Hero (HMCL Niloy): 09611 566666

- Splendor+: on sale new, and the price? [`splendor-onsale`]

## 4. Yamaha (ACI Motors): 16533

- R15 V4: BS7 বা ২০২৫ মডেল কি আলাদা দামে বিক্রি হয়? [`r15v4-bs7`]
- XSR155 আর FZS V2 DD: ABS আছে? FZS V2 DD-র ট্যাংক কত লিটার? [`xsr155-abs`, `fzsv2-abs`, `fzsv2-tank`]
- Ray ZR 125: হাইব্রিড, না সাধারণ? [`rayzr-hybrid`]
- সারা দেশে সার্ভিস সেন্টার কয়টা? [`yamaha-service`]

## 5. Suzuki (Rancon): 16638

- V-Strom SX 250: on sale new, and the price? [`vstrom-price`]
- Access 125: ওজন, টর্ক, আর সামনে ডিস্ক ব্রেকের ভ্যারিয়েন্ট আছে কি? [`access-weight`, `access-torque`, `access-brakes`]
- GSX-R150-এর ওজন, আর Gixxer কার্বুরেটর ডাবল ডিস্কের ট্যাংক কত লিটার? [`gsxr150-weight`, `gixxer-carb-tank`]

## 6. Honda (BHL): 08000430430

- SP160: সিঙ্গেল ডিস্ক ভ্যারিয়েন্টে কি ABS আছে? [`sp160-abs`]

## 7. Runner: 09611222000

- KTM Duke 125 and RC 125: on sale new, and the price? [`duke125-onsale`, `rc125-onsale`]
- Knight Rider V2: the price? [`knightrider-price`]
- ভেসপা আর এপ্রিলিয়ার পরিবেশক কি রানার? KTM-এর জন্য আলাদা নম্বর আছে? [`vespa-aprilia-network`, `hotlines`]
- Vespa VXL 125: কার্বুরেটর, না ফুয়েল ইনজেকশন? দাম কত? [`vxl-fuel`, `vxl-price`]
- সারা দেশে রানারের শোরুম আর সার্ভিস সেন্টার কয়টা? [`runner-network`]

## If you have ten more minutes

- Lifan (Rasel Industries), +8801971834488: KPT 150 4V price; since which year. [`kpt-price`, `lifan-since`]
- Haojue (Karnaphuli), 08 000 333 333: DR160 price; showrooms and service centres. [`dr160-price`, `haojue-network`]
- GPX (Speedoz), 01990-400600: showrooms and service centres. [`gpx-network`]
- Royal Enfield, 16598 (9am to 9pm, on its [support page](https://www.royalenfield.com/bd/en/support/)): confirm that this is the number to publish. [`hotlines`]

Zontes, Walton and Revoo have no number we could confirm, so there is no call for them.
