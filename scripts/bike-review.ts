// Builds tools/review/bikes.html: every bike in bikes.json next to what bikebd.com says now (on sale, upcoming, discontinued,
// price), plus bikebd's on-sale models we do not list. The owner sets tier, price and keep/remove there and saves a JSON file.
// Run `tsx scripts/bikebd-catalogue.ts` first. Usage: tsx scripts/bike-review.ts
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Entry } from "./bikebd-catalogue";

type Bike = { id: string; brand: string; model: string; variant?: string; category: string; status: string; tier?: number; priceBDT: number; priceNote?: string; priceAsOf: string; priceSource: string; sources: string[]; variants?: { priceSource: string }[]; engine: { cc: number } };

const slugs = (s: string[]) => s.flatMap((u) => u.match(/bikebd\.com\/price\/([^/?#]+)/)?.[1] ?? []);
const words = (s: string) => s.toLowerCase().replace(/&/g, " ").replace(/(\d)\s*cc\b/g, "$1").replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2").split(/[^a-z0-9]+/).filter(Boolean);
const brandSlug = (b: string) => b.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * bikebd entries for one bike: pages it cites plus same-brand entries whose name holds every word of our model name.
 * "cited" = the entry is our priceSource page (its price can be trusted for this variant); "name" = nearest-priced
 * on-sale variant, which may be a different variant and needs a look.
 */
export function matchBike(b: Bike, entries: Entry[]) {
  const cited = slugs([b.priceSource, ...b.sources, ...(b.variants ?? []).map((v) => v.priceSource)]);
  const want = words(b.model);
  const all = entries.filter((e) => cited.includes(e.slug) || (e.brand === brandSlug(b.brand) && want.every((w) => words(e.name).includes(w))));
  const own = all.find((e) => e.slug === slugs([b.priceSource])[0] && e.state !== "upcoming");
  if (own) return { how: "cited" as const, primary: own, all };
  const gap = (e: Entry) => (e.state !== "available" ? 1e9 + (e.state === "discontinued" ? 0 : 1) : e.price ? Math.abs(e.price - b.priceBDT) : 1e8);
  const primary = [...all].sort((x, y) => gap(x) - gap(y))[0] ?? null;
  return { how: primary ? ("name" as const) : ("none" as const), primary, all };
}

export function build(bikes: Bike[], entries: Entry[], fetched: string) {
  const claimed = new Set<string>();
  const ours = bikes.map((b) => {
    const m = matchBike(b, entries);
    m.all.forEach((e) => claimed.add(e.slug));
    return { id: b.id, brand: b.brand, model: b.model, variant: b.variant ?? "", category: b.category, cc: b.engine.cc, status: b.status, tier: b.tier ?? null, price: b.priceBDT, asOf: b.priceAsOf, source: b.priceSource, how: m.how, bb: m.primary, noted: !!m.primary?.price && (b.priceNote ?? "").includes(m.primary.price.toLocaleString("en-IN")), others: m.all.filter((e) => e !== m.primary).map((e) => ({ name: e.name, slug: e.slug, price: e.price, state: e.state })) };
  });
  const fresh = entries.filter((e) => e.state === "available" && !claimed.has(e.slug));
  return { fetched, ours, fresh };
}

function main() {
  const dir = new URL("../tools/review/", import.meta.url);
  const bikes: Bike[] = JSON.parse(readFileSync(new URL("../src/data/bikes.json", import.meta.url), "utf8"));
  const bb = JSON.parse(readFileSync(new URL("bikebd.json", dir), "utf8"));
  const data = build(bikes, bb.entries, bb.fetched);
  const page = readFileSync(new URL("bike-review.html", import.meta.url), "utf8").replace("/*DATA*/null", JSON.stringify(data).replace(/</g, "\\u003c"));
  writeFileSync(new URL("bikes.html", dir), page);
  const n = (k: string) => data.ours.filter((o) => o.how === k).length;
  const st = (k: string) => data.ours.filter((o) => o.bb?.state === k).length;
  console.log(`${data.ours.length} bikes: ${n("cited")} by cited page, ${n("name")} by name, ${n("none")} not found. On bikebd: ${st("available")} on sale, ${st("discontinued")} discontinued, ${st("upcoming")} upcoming. ${data.fresh.length} on-sale bikebd models we do not list.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
