// Price watch: reads each bike's official BD distributor page (the OFFICIAL table in scripts/price-refresh.ts, same parsers,
// robots.txt and 2 s delay), compares it with src/data/bikes.json and writes DRAFT price-corrections entries to a separate file.
// It never edits bikes.json or src/data/price-corrections.json: a person decides whether a gap is our mistake (a correction)
// or a market move (not a correction), then copies the entries they agree with.
// Usage: npx tsx tools/price-watch/price-watch.ts [--out <file>] [--date YYYY-MM-DD]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OFFICIAL, check, liveGet, type Bike, type Check } from "../../scripts/price-refresh";
import type { PriceCorrection } from "../../src/lib/history";

const root = new URL("../../", import.meta.url);
const DEFAULT_OUT = fileURLToPath(new URL("tools/price-watch/price-corrections.draft.json", root));
const PROTECTED = ["src/data/bikes.json", "src/data/price-corrections.json"].map((f) => fileURLToPath(new URL(f, root)));

/** Draft entries for every headline price the official page puts elsewhere ("changed", or "suspect" = over 30% off, which is
 * either our error or a parse error). Variants are left out: price history tracks the headline price only. */
export function drafts(checks: Check[], live: PriceCorrection[], date: string): PriceCorrection[] {
  return checks
    .filter((c) => !c.variant && (c.status === "changed" || c.status === "suspect"))
    .filter((c) => !live.some((e) => e.id === c.id && e.date === date))
    .map((c) => ({ id: c.id, date }));
}

/** Bikes with no official headline page to read (TVS, Runner, Chinese brands, used-only, browser-rendered prices). */
export const uncovered = (bikes: Bike[], official = OFFICIAL) => bikes.filter((b) => !official.some(([id, v]) => id === b.id && !v));

async function main() {
  const argv = process.argv.slice(2), arg = (k: string) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
  const out = resolve(arg("--out") ?? DEFAULT_OUT);
  if (PROTECTED.includes(out)) throw new Error(`refusing to write ${out}: drafts go to a separate file`);
  const date = arg("--date") ?? new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date must be YYYY-MM-DD, got ${date}`);
  const bikes: Bike[] = JSON.parse(readFileSync(PROTECTED[0], "utf8"));
  const live: PriceCorrection[] = JSON.parse(readFileSync(PROTECTED[1], "utf8"));

  const { checks } = await check(bikes, liveGet("price-watch/1 (official price check, one request every 2 s)"));
  if (checks.every((c) => c.status === "error")) throw new Error("every official page failed to load; nothing written");
  const n = (s: Check["status"]) => checks.filter((c) => c.status === s).length;
  console.log(`${checks.length} official prices: ${n("changed")} changed, ${n("suspect")} suspect, ${n("same")} same, ${n("missing")} not found, ${n("error")} not fetched`);
  for (const c of checks.filter((x) => x.status !== "same"))
    console.log(`  ${c.status.padEnd(7)} ${c.id}${c.variant ? ` [${c.variant}]` : ""}: ${c.old}${c.now == null ? "" : ` -> ${c.now}`}${c.note ? `  (${c.note})` : ""}`);
  const rest = uncovered(bikes);
  console.log(`${rest.length} bikes have no official page to read (owner checklist): ${rest.map((b) => b.id).join(", ")}`);

  const draft = drafts(checks, live, date);
  // Same layout as the live file (one entry per line), so entries can be copied across as they are.
  writeFileSync(out, draft.length ? `[\n${draft.map((e) => `  { "id": ${JSON.stringify(e.id)}, "date": ${JSON.stringify(e.date)} }`).join(",\n")}\n]\n` : "[]\n");
  console.log(`${draft.length} draft entries -> ${out}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main().catch((e) => { console.error(String(e?.message ?? e)); process.exit(1); });
