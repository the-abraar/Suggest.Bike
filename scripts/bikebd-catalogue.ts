// Reads every bikebd.com brand page and records which models are on sale (with price) and which are discontinued, then
// matches them to bikes.json. Writes tools/review/bikebd.json (gitignored). Changes no data.
// Honours robots.txt, one request every 2 s (liveGet). Usage: tsx scripts/bikebd-catalogue.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { liveGet, type Get } from "./price-refresh";

const UA = "suggest-bike-catalogue-check/1 (+https://suggest.bike; monthly model-list check, one request every 2 s)";
const BASE = "https://www.bikebd.com";

export type Entry = { brand: string; slug: string; name: string; price: number | null; cc: number | null; category: string | null; state: "available" | "upcoming" | "discontinued" };

const text = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const slugOf = (href: string) => href.match(/\/price\/([^"/?#]+)/)?.[1] ?? "";

/** Parses one brand page: the "All Available" cards (data-price 0 = price not out yet), the "Upcoming" cards and the "Discontinued" legacy cards. */
export function parseBrand(html: string, brand: string): Entry[] {
  const out: Entry[] = [];
  for (const card of html.split('<div class="bw-bike-card"').slice(1)) {
    const a = card.match(/<a href="([^"]+)"\s+class="bw-bike-model-name">([\s\S]*?)<\/a>/);
    if (!a) continue;
    const price = card.match(/data-price="(\d+)"/)?.[1];
    out.push({ brand, slug: slugOf(a[1]), name: text(a[2]), price: price && +price > 0 ? +price : null, cc: Number(card.match(/bw-spec-cc">([\d.]+)/)?.[1]) || null, category: card.match(/data-category="([^"]*)"/)?.[1] || null, state: /^\s*data-category=/.test(card) ? "available" : "upcoming" }); // upcoming cards carry no data-* attributes
  }
  // Discontinued cards: <a href="..." class="bw-disc-card" ...> ... <h4 class="bw-disc-name">Name</h4> ... ৳ 262,500
  for (const m of html.matchAll(/<a href="([^"]+)"\s+class="bw-disc-card"[\s\S]*?bw-disc-name">([\s\S]*?)<\/h4>[\s\S]*?bw-disc-price-val">([^<]*)</g)) {
    const p = Number(m[3].replace(/\D/g, ""));
    out.push({ brand, slug: slugOf(m[1]), name: text(m[2]), price: p || null, cc: null, category: null, state: "discontinued" });
  }
  return out;
}

export async function crawl(get: Get) {
  const index = await get(`${BASE}/brand`);
  if (typeof index === "number") throw new Error(`brand index: ${index || "network error or robots.txt"}`);
  const brands = [...new Set([...index.matchAll(/href="https:\/\/www\.bikebd\.com\/brand\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
  const entries: Entry[] = [];
  const failed: string[] = [];
  for (const b of brands) {
    const page = await get(`${BASE}/brand/${b}`);
    if (typeof page === "number") { failed.push(`${b}: ${page}`); continue; }
    const got = parseBrand(page, b);
    process.stderr.write(`${b}: ${got.filter((e) => e.state === "available").length} on sale, ${got.filter((e) => e.state === "upcoming").length} upcoming, ${got.filter((e) => e.state === "discontinued").length} discontinued\n`);
    entries.push(...got);
  }
  return { brands, entries, failed };
}

async function main() {
  const { brands, entries, failed } = await crawl(liveGet(UA));
  const dir = new URL("../tools/review/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL("bikebd.json", dir), JSON.stringify({ fetched: new Date().toISOString(), brands, failed, entries }, null, 1));
  console.log(`${brands.length} brands, ${entries.length} entries, ${failed.length} failed${failed.length ? `: ${failed.join(", ")}` : ""}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main().catch((e) => { console.error(e); process.exit(1); });
