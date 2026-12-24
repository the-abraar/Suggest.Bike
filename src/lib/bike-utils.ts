// Bike helpers that need no catalogue: formatting, labels, scores, JSON-LD. The layout, header search and the guide,
// legal, about and method pages import this module, not ./bikes, so they do not ship the bike index (critique section 2).
import networks from "@/data/networks.json";
import type { Bike, BikeLite, BrandNetwork, Category, Collection, EngineOil, MaintenanceInterval, MaintenanceItemKey, ScoreKey } from "./types";
import { langHref, SITE } from "./site";

export const fullName = (b: Pick<BikeLite, "brand" | "model">) => `${b.brand} ${b.model}`;

export const CATEGORIES: Record<Category, { en: string; bn: string; blurb: string; blurbBn: string }> = {
  commuter: { en: "Commuter", bn: "কমিউটার", blurb: "100–125cc daily runners. Cheap to buy, cheaper to run.", blurbBn: "১০০–১২৫cc প্রতিদিনের বাইক। কিনতে সস্তা, চালাতে আরও সস্তা।" },
  street: { en: "Street", bn: "স্ট্রিট", blurb: "The 150–165cc all-rounders most of Bangladesh rides.", blurbBn: "১৫০–১৬৫cc অলরাউন্ডার — বাংলাদেশের বেশিরভাগ মানুষ যা চালায়।" },
  naked: { en: "Naked", bn: "নেকেড", blurb: "Sharper, faster, more aggressive streetfighters.", blurbBn: "আরও ধারালো, দ্রুত, আগ্রাসী স্ট্রিটফাইটার।" },
  sport: { en: "Sport", bn: "স্পোর্টস", blurb: "Full fairings, clip-ons, highway speed.", blurbBn: "ফুল ফেয়ারিং, ক্লিপ-অন হ্যান্ডেল, হাইওয়ে স্পিড।" },
  adventure: { en: "Adventure", bn: "অ্যাডভেঞ্চার", blurb: "Long suspension for broken roads and village trails.", blurbBn: "ভাঙা রাস্তা আর গ্রামের পথের জন্য লম্বা সাসপেনশন।" },
  cruiser: { en: "Cruiser", bn: "ক্রুজার", blurb: "Low seat, relaxed posture, easy miles.", blurbBn: "নিচু সিট, আরামদায়ক বসা, সহজ লম্বা পথ।" },
  classic: { en: "Classic", bn: "ক্লাসিক", blurb: "Retro charm — thump, chrome and character.", blurbBn: "রেট্রো আকর্ষণ — থাম্প, ক্রোম আর চরিত্র।" },
  scooter: { en: "Scooter", bn: "স্কুটার", blurb: "Gearless, easy, storage under the seat.", blurbBn: "গিয়ারলেস, সহজ, সিটের নিচে জায়গা।" },
};

export const COLLECTIONS: Record<Collection, { en: string; bn: string }> = {
  legendary: { en: "Legendary", bn: "কিংবদন্তি" },
  "old-school": { en: "Old-school", bn: "ওল্ড-স্কুল" },
};

export const SCORE_LABELS: Record<ScoreKey, { en: string; bn: string; hint: string; hintBn: string }> = {
  reliability: { en: "Reliability", bn: "নির্ভরযোগ্যতা", hint: "How rarely it leaves you stranded", hintBn: "কতটা কম রাস্তায় ফেলে যায়" },
  mechanicFamiliarity: { en: "Mechanic familiarity", bn: "মেকানিক পরিচিতি", hint: "Can the local mistri fix it, or only the dealer?", hintBn: "লোকাল মিস্ত্রি পারবে, নাকি শুধু ডিলার?" },
  partsAvailability: { en: "Parts availability", bn: "পার্টস সহজলভ্যতা", hint: "Found in Bangshal & district bazaars, or ordered?", hintBn: "বংশাল আর জেলার বাজারে পাওয়া যায়, নাকি অর্ডার দিতে হয়?" },
  resale: { en: "Resale value", bn: "রিসেল ভ্যালু", hint: "How much you get back when you sell", hintBn: "বিক্রির সময় কত ফেরত পাবেন" },
  comfort: { en: "Comfort", bn: "আরাম", hint: "Seat, suspension and posture over an hour", hintBn: "এক ঘণ্টা চালালে সিট, সাসপেনশন ও বসার আরাম" },
  cityHandling: { en: "City handling", bn: "শহরে চালানো", hint: "Dhaka traffic: weight, clutch, heat, turning", hintBn: "ঢাকার জ্যাম: ওজন, ক্লাচ, গরম, ঘোরানো" },
  highway: { en: "Highway", bn: "হাইওয়ে", hint: "Stability and reserve power at 80–100 km/h", hintBn: "৮০–১০০ km/h-এ স্থিরতা ও বাড়তি পাওয়ার" },
  pillion: { en: "Pillion", bn: "পিলিয়ন", hint: "Comfort and stability with a passenger", hintBn: "পিলিয়নসহ আরাম ও স্থিরতা" },
  offroad: { en: "Rough roads", bn: "ভাঙা রাস্তা", hint: "Broken roads, village tracks, flooded patches", hintBn: "ভাঙা রাস্তা, গ্রামের পথ, পানি জমা জায়গা" },
  performance: { en: "Performance", bn: "পারফরম্যান্স", hint: "Acceleration and outright pace", hintBn: "এক্সেলারেশন ও গতি" },
  beginnerFriendly: { en: "Beginner friendly", bn: "নতুনদের জন্য", hint: "Forgiving, light, easy to learn on", hintBn: "ক্ষমাশীল, হালকা, শেখা সহজ" },
};

/** Latin digits to Bangla (2,85,364 → ২,৮৫,৩৬৪). Only for numbers: model names like "N160" keep Latin digits. */
export const bnDigits = (s: string) => s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

const BN_UNITS = new Set(["cc", "km", "kmpl", "kmph", "kg", "mm", "cm", "m", "Nm", "PS", "hp", "bhp", "kW", "kWh", "Wh", "W", "Ah", "L", "l", "rpm"]);

/**
 * Bangla digits for hand-written Bangla copy. Leaves model names alone: a number glued to a letter (R15, SP125, 4V), after a
 * Latin word (Pulsar 150, RTR 160), URLs, hotlines and long digit runs (5+ digits, leading 0) keep Latin digits.
 * shortcut: a number after a Latin word stays Latin even when it is a count ("TVS 5 models"); years (19xx/20xx) always convert.
 */
export function bnNumerals(s: string): string {
  return s.replace(/\d+(?:[.,]\d+)*/g, (m, off: number) => {
    const before = s.slice(0, off), after = s.slice(off + m.length);
        if (/\S*(?:https?:|www\.|@)\S*$/.test(before + m)) return m;
    if (/^(19|20)\d\d$/.test(m)) return bnDigits(m);
    if (/^\d{5,}$/.test(m) || (m.length > 1 && m[0] === "0" && m[1] !== "." && m[1] !== ",")) return m;
    if (/[A-Za-z][.\-/]?$/.test(before) || /[A-Za-z][A-Za-z0-9.+\-]*\s$/.test(before)) return m;
    const unit = /^[A-Za-z]+/.exec(after)?.[0];
    if (unit && !BN_UNITS.has(unit)) return m;
    return bnDigits(m);
  });
}

/** Bangladeshi digit grouping: ৳1,95,000; Bangla digits on Bangla pages. */
export function formatBDT(n: number, lang: "en" | "bn" = "en") {
  const s = "৳" + Math.round(n).toLocaleString("en-IN");
  return lang === "bn" ? bnDigits(s) : s;
}

/** "10W-30, API SL, JASO MA2, 1.0 L (1.1 L with filter)". Grade and spec stay Latin in Bangla: they are printed that way on the bottle. */
export function engineOilText(o: Pick<EngineOil, "grade" | "spec" | "litres" | "litresWithFilter">, lang: "en" | "bn" = "en") {
  const l = (n: number) => { const s = Number.isInteger(n) ? n.toFixed(1) : String(n); return lang === "bn" ? bnDigits(s) : s; };
  const filter = o.litresWithFilter !== undefined && o.litresWithFilter !== o.litres
    ? lang === "bn" ? ` (ফিল্টারসহ ${l(o.litresWithFilter)} লিটার)` : ` (${l(o.litresWithFilter)} L with filter)`
    : "";
  return [o.grade, o.spec, lang === "bn" ? `${l(o.litres)} লিটার${filter}` : `${l(o.litres)} L${filter}`].filter(Boolean).join(", ");
}

/** ৳2.65 lakh / ৳2.65 লাখ; 100 lakh and up is crore (৳99,99,999 rounds to ৳1 crore, not "৳100 lakh"). */
export function formatLakh(n: number, lang: "en" | "bn" = "en") {
  if (n < 100000) return formatBDT(n, lang);
  const short = (x: number) => (x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.?0+$/, "");
  const l = short(n / 1e5);
  if (+l < 100) return lang === "bn" ? `৳${bnDigits(l)} লাখ` : `৳${l} lakh`;
  return lang === "bn" ? `৳${bnDigits(short(n / 1e7))} কোটি` : `৳${short(n / 1e7)} crore`;
}

export const avgMileage = (b: Pick<BikeLite, "mileageKmpl">) => (b.mileageKmpl[0] + b.mileageKmpl[1]) / 2;

export const absLabel = (b: Pick<BikeLite, "brakes">, lang: "en" | "bn" = "en") =>
  lang === "bn"
    ? { none: "ABS নেই", single: "সিঙ্গেল-চ্যানেল ABS", dual: "ডুয়াল-চ্যানেল ABS", cbs: "CBS" }[b.brakes.abs]
    : { none: "No ABS", single: "Single-channel ABS", dual: "Dual-channel ABS", cbs: "CBS" }[b.brakes.abs];

export const brakeLabel = (b: Pick<BikeLite, "brakes">, lang: "en" | "bn" = "en") => {
  const w = (t: "disc" | "drum") => (lang === "bn" ? (t === "disc" ? "ডিস্ক" : "ড্রাম") : t === "disc" ? "Disc" : "Drum");
  return `${w(b.brakes.front)} / ${w(b.brakes.rear)}`;
};

/** Scooters (CVT) have a belt and clutch shoes, not a chain and clutch plates. */
export function partLabel(b: Pick<BikeLite, "gears">, name: string, lang: "en" | "bn" = "en") {
  const cvt = b.gears === 0;
  const map: Record<string, [string, string]> = {
    "Brake pads/shoes (front)": ["Brake pads/shoes (front)", "ব্রেক প্যাড/শু (সামনে)"],
    "Chain & sprocket set": cvt ? ["Drive belt", "ড্রাইভ বেল্ট"] : ["Chain & sprocket set", "চেইন-স্প্রকেট সেট"],
    "Air filter": ["Air filter", "এয়ার ফিল্টার"],
    "Engine oil change": ["Engine oil change", "ইঞ্জিন অয়েল পরিবর্তন"],
    "Clutch plate set": cvt ? ["Clutch shoes", "ক্লাচ শু"] : ["Clutch plate set", "ক্লাচ প্লেট সেট"],
  };
  const m = map[name];
  return m ? m[lang === "bn" ? 1 : 0] : name;
}

export const tagline = (b: Pick<BikeLite, "tagline" | "taglineBn">, lang: "en" | "bn") => (lang === "bn" && b.taglineBn ? b.taglineBn : b.tagline);

export const NETWORKS = networks as Record<string, BrandNetwork>;
/** False while networks.json is empty: network UI and weighting must hide, not invent values. */
export const HAS_NETWORKS = Object.keys(NETWORKS).length > 0;
export const networkFor = (brand: string): BrandNetwork | undefined => NETWORKS[brand];

/** 0–1: how easy it is to find a showroom/workshop outside Dhaka. Unknown brands are treated as small networks. */
export function networkReach(brand: string) {
  const n = NETWORKS[brand];
  // No official count is "unknown", not "small": neutral score, above the 0.45 small-network warning in match.ts.
  if (!n) return 0.5;
  const centres = n.serviceCentres ?? n.showrooms ?? 0;
  const div = n.allDivisions ? 1 : Math.min(1, n.divisions.length / 8);
  return Math.min(1, 0.15 + Math.min(centres, 300) / 300 * 0.55 + div * 0.3);
}

export const isEv = (b: Pick<BikeLite, "engine">) => b.engine.fuel === "electric";
/** "40–45 kmpl", or for EVs the real range per charge (their mileageKmpl is a derived petrol-cost equivalent, not for display). */
export const mileageText = (b: Pick<BikeLite, "engine" | "mileageKmpl" | "ev">) =>
  b.ev ? `${b.ev.realRangeKm[0]}–${b.ev.realRangeKm[1]} km/charge` : `${b.mileageKmpl[0]}–${b.mileageKmpl[1]} kmpl`;
export const ccLabel =(b: Pick<BikeLite, "engine">) => (isEv(b) ? "Electric" : `${Math.round(b.engine.cc)}cc`);

/**
 * schema.org Product for a bike page. Only bikes on sale with a price and confirmed availability carry an Offer: the list
 * price. It states no stock and no seller, because this site sells nothing and cannot see stock (critique 15 Oct N7).
 * Used-only bikes have no list price, and "unconfirmed" bikes may not be sold new, so neither gets an Offer.
 */
// Product has no inLanguage in schema.org, so the /bn/ twin only swaps in the Bangla description.
/** BreadcrumbList matching a page's visible breadcrumb: [label, EN path] from the top down. */
export function breadcrumbJsonLd(lang: "en" | "bn", trail: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + langHref(path, lang) })),
  };
}

/** Null when there is no list price to offer: Google rejects a Product with no offers, review or rating, and we have none to claim. */
export function productJsonLd(b: Pick<Bike, "id" | "brand" | "model" | "tagline" | "status" | "availability" | "priceBDT" | "bn">, lang: "en" | "bn" = "en") {
  if (b.status !== "on-sale" || b.availability === "unconfirmed" || !(b.priceBDT > 0)) return null;
  const url = SITE.url + langHref(`/bikes/${b.id}/`, lang);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(b),
    brand: { "@type": "Brand", name: b.brand },
    category: "Motorcycle",
    description: (lang === "bn" && b.bn?.tagline) || b.tagline,
    url,
    image: `${url}og.png`,
    offers: {
      "@type": "Offer",
      price: b.priceBDT,
      priceCurrency: "BDT",
      itemCondition: "https://schema.org/NewCondition",
      url, // our page, which cites the price source; pointing at bikebd would hand it the click
    },
  };
}

/** One overall number used for sorting "best rated". */
export function overall(b: BikeLite) {
  const s = b.scores;
  return (
    (s.reliability * 1.4 +
      s.mechanicFamiliarity +
      s.partsAvailability +
      s.resale +
      s.comfort +
      s.cityHandling +
      s.highway * 0.8 +
      s.performance * 0.8) /
    8.0
  );
}

/** Price bands used on the home page and browse filters. */
export const PRICE_BANDS = [
  { id: "u150", label: "Under ৳1.5 lakh", labelBn: "৳১.৫ লাখের নিচে", min: 0, max: 150000 },
  { id: "150-250", label: "৳1.5 – 2.5 lakh", labelBn: "৳১.৫ – ২.৫ লাখ", min: 150000, max: 250000 },
  { id: "250-400", label: "৳2.5 – 4 lakh", labelBn: "৳২.৫ – ৪ লাখ", min: 250000, max: 400000 },
  { id: "400p", label: "৳4 lakh +", labelBn: "৳৪ লাখ +", min: 400000, max: Infinity },
] as const;

const BRAND_COLORS: Record<string, string> = {
  Honda: "#d32f2f",
  Yamaha: "#2448b5",
  Suzuki: "#0f7c8c",
  Bajaj: "#33393f",
  TVS: "#e0592a",
  Hero: "#c2410c",
  KTM: "#f26b0f",
  "Royal Enfield": "#7a2e2e",
  Runner: "#1f7a4d",
  Lifan: "#4a5568",
  GPX: "#0a84c6",
  Keeway: "#7c3aed",
  Haojue: "#9b2c2c",
  Aprilia: "#b91c1c",
  Vespa: "#4f9d8a",
  Benelli: "#166534",
  Walton: "#0369a1",
};

/** Engine-oil service interval in km: a Bangladesh manual's figure when we have one, else the record's BD interval (India/PH manuals run 2-4x longer). */
export const periodicServiceIntervalKm = (b: Pick<BikeLite, "serviceIntervalKm" | "maintenance">) =>
  (b.maintenance?.source.region === "BD" ? b.maintenance.items.oilChange?.km : undefined) ?? b.serviceIntervalKm;

export const MAINTENANCE_ITEM_ORDER: MaintenanceItemKey[] = [
  "oilChange",
  "oilFilter",
  "airFilter",
  "sparkPlug",
  "chain",
  "chainTension",
  "driveBelt",
  "valveClearance",
  "frontDiscPads",
  "rearDrumPads",
  "brakeFluid",
  "radiatorCoolant",
  "clutchCable",
  "throttleCables",
  "forkSeals",
  "wheelBearings",
  "brakeRotors",
  "suspension",
  "tire",
  "battery",
];

export const MAINTENANCE_ITEM_LABELS: Record<MaintenanceItemKey, { en: string; bn: string }> = {
  oilChange: { en: "Engine oil", bn: "ইঞ্জিন অয়েল" },
  oilFilter: { en: "Oil filter", bn: "অয়েল ফিল্টার" },
  airFilter: { en: "Air filter", bn: "এয়ার ফিল্টার" },
  sparkPlug: { en: "Spark plug", bn: "স্পার্ক প্লাগ" },
  chain: { en: "Drive chain lube & clean", bn: "চেইন পরিষ্কার ও লুব" },
  chainTension: { en: "Chain slack & tension", bn: "চেইন টেনশন" },
  driveBelt: { en: "Drive belt", bn: "ড্রাইভ বেল্ট" },
  valveClearance: { en: "Valve clearance", bn: "ভাল্ভ ক্লিয়ারেন্স" },
  frontDiscPads: { en: "Front brake pads/shoes", bn: "সামনের ব্রেক প্যাড/শু" },
  rearDrumPads: { en: "Rear brake pads/shoes", bn: "পেছনের ব্রেক প্যাড/শু" },
  brakeFluid: { en: "Brake fluid", bn: "ব্রেক ফ্লুইড" },
  radiatorCoolant: { en: "Radiator coolant", bn: "রেডিয়েটর কুল্যান্ট" },
  clutchCable: { en: "Clutch cable", bn: "ক্লাচ কেবল" },
  throttleCables: { en: "Throttle cables", bn: "থ্রটল কেবল" },
  forkSeals: { en: "Fork oil & seals", bn: "ফর্ক অয়েল ও সিল" },
  wheelBearings: { en: "Wheel bearings", bn: "হুইল বিয়ারিং" },
  brakeRotors: { en: "Brake discs/rotors", bn: "ব্রেক ডিস্ক" },
  suspension: { en: "Rear suspension", bn: "পেছনের সাসপেনশন" },
  tire: { en: "Tyres", bn: "টায়ার" },
  battery: { en: "Battery", bn: "ব্যাটারি" },
};

export function maintenanceIntervalText(item: MaintenanceInterval, lang: "en" | "bn" = "en"): string {
  const parts: string[] = [];
  if (item.km !== undefined) {
    const km = item.km.toLocaleString("en-IN");
    parts.push(lang === "bn" ? `${bnDigits(km)} km` : `${km} km`);
  }
  if (item.days !== undefined) {
    const days = String(item.days);
    parts.push(lang === "bn" ? `${bnDigits(days)} দিন` : `${days} days`);
  }
  return parts.join(lang === "bn" ? " বা " : " or ");
}

export const brandColor = (brand: string) => BRAND_COLORS[brand] ?? "#475569";
