// Price watch (tools/price-watch/price-watch.ts): saved distributor pages in, draft price-corrections entries out. No network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import bikesJson from "../src/data/bikes.json";
import { check, type Bike, type OFFICIAL } from "../scripts/price-refresh";
import { drafts, uncovered } from "../tools/price-watch/price-watch";

const fx = (f: string) => readFileSync(new URL(`fixtures/price-refresh/${f}`, import.meta.url), "utf8");
const bikes = bikesJson as unknown as Bike[];

test("price-watch: only headline prices the official page moves become drafts, in price-corrections.json's shape", async () => {
  const data = structuredClone(bikes);
  const bike = (id: string) => data.find((b) => b.id === id)!;
  const N160 = "https://www.bajajauto.com/en-bd/bikes/pulsar-n160-dc-abs", SP160 = "https://www.bdhonda.com/products/sp160";
  const BULLET = "https://www.royalenfield.com/bd/en/motorcycles/bullet-350/", SUZUKI = "https://www.suzuki.com.bd/bikes";
  // Prices pinned so the test does not move with the data; ids come from bikes.json.
  bike("bajaj-pulsar-n160").priceBDT = 270000; // page 273,600: changed
  bike("honda-sp160").priceBDT = 225000; // page 225,000: same
  bike("honda-sp160").variants!.find((v) => v.name === "Single Disc")!.priceBDT = 190000; // variant moves: no draft
  bike("royal-enfield-bullet-350").priceBDT = 200000; // page 417,500, +109%: suspect, still drafted for a person to judge
  bike("suzuki-gixxer-250").priceBDT = 370000; // page 379,950 but a live entry for the same day already exists
  const pages: Record<string, string> = { [N160]: fx("bajaj-pulsar-n160-dc-abs.html"), [SP160]: fx("honda-sp160.html"), [BULLET]: fx("re-bullet-350.html"), [SUZUKI]: fx("suzuki-bikes.html") };
  const official: typeof OFFICIAL = [
    ["bajaj-pulsar-n160", "", N160, ""],
    ["honda-sp160", "", SP160, "Double Disc ABS"],
    ["honda-sp160", "Single Disc", SP160, "Single Disc"],
    ["royal-enfield-bullet-350", "", BULLET, "Standard - Maroon"],
    ["suzuki-gixxer-250", "", SUZUKI, "GIXXER 250"],
    ["walton-takyon-fusion-25td", "", "https://waltonbd.com/takyon-fusion-25td", ""], // not served: error, no draft
  ];
  const { checks } = await check(data, async (u) => pages[u] ?? 0, official);
  assert.deepEqual(checks.map((c) => c.status), ["changed", "same", "changed", "suspect", "changed", "error"]);
  const out = drafts(checks, [{ id: "suzuki-gixxer-250", date: "2026-12-04" }], "2026-12-04");
  assert.deepEqual(out, [{ id: "bajaj-pulsar-n160", date: "2026-12-04" }, { id: "royal-enfield-bullet-350", date: "2026-12-04" }]);
  const live = JSON.parse(readFileSync(new URL("../src/data/price-corrections.json", import.meta.url), "utf8"));
  for (const e of out) assert.deepEqual(Object.keys(e), Object.keys(live[0]), "same keys, same order as the live file");
});

test("price-watch: bikes without an official headline page are reported, covered ones are not", () => {
  const ids = uncovered(bikes).map((b) => b.id);
  assert.ok(ids.some((id) => bikes.find((b) => b.id === id)!.brand === "TVS"), "TVS has no official BD page");
  assert.ok(!ids.includes("bajaj-pulsar-n160") && !ids.includes("honda-sp160"));
});
