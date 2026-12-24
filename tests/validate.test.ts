// scripts/validate-data.mjs on edited copies of bikes.json: the internal-note lint and the price-age gate. Run: npm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Bike, EngineOil, MaintenanceSchedule } from "../src/lib/types";
import { engineOilText, maintenanceIntervalText, periodicServiceIntervalKm } from "../src/lib/bike-utils";
import offersFixture from "./fixtures/offers.json";
import bikes from "../src/data/bikes.json";

const real = (): Bike[] => JSON.parse(readFileSync(new URL("../src/data/bikes.json", import.meta.url), "utf8"));
const validate = (bikes: Bike[], env: Record<string, string> = {}, offers?: unknown) => {
  const dir = mkdtempSync(join(tmpdir(), "sb-validate-"));
  const [file, offersFile] = [join(dir, "bikes.json"), join(dir, "offers.json")];
  writeFileSync(file, JSON.stringify(bikes));
  if (offers) writeFileSync(offersFile, JSON.stringify(offers));
  const args = [new URL("../scripts/validate-data.mjs", import.meta.url).pathname, file, ...(offers ? [offersFile] : [])];
  const r = spawnSync(process.execPath, args, { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: r.stdout };
};

test("validate: the real data passes", () => assert.equal(validate(real()).code, 0));

test("validate: an internal note in public text fails; the same words in dataNote pass", () => {
  const bikes = real();
  const onSale = bikes.find((b) => b.status === "on-sale")!;
  onSale.variant = "Name as used by the user (unconfirmed)";
  const r = validate(bikes);
  assert.equal(r.code, 1);
  assert.match(r.out, new RegExp(`${onSale.id}: public text contains "user"`));

  const ok = real();
  ok[0].dataNote = "BikeBD data is a placeholder; TODO(owner) confirm with the user";
  assert.equal(validate(ok).code, 0);
});

test("validate: availability is only 'unconfirmed' on an on-sale bike", () => {
  const bikes = real();
  const used = bikes.find((b) => b.status === "used-only")!;
  used.availability = "unconfirmed";
  assert.match(validate(bikes).out, new RegExp(`${used.id}: bad availability`));
});

test("validate: old prices fail only when shown as checked (on sale); PRICE_FAIL_DAYS overrides the limit", () => {
  const bikes = real();
  const onSale = bikes.find((b) => b.status === "on-sale")!;
  const used = bikes.find((b) => b.status === "used-only")!;
  onSale.priceAsOf = used.priceAsOf = "2020-01";
  const r = validate(bikes);
  assert.equal(r.code, 1);
  assert.match(r.out, new RegExp(`- ${onSale.id}: price \\d+d old`));
  assert.doesNotMatch(r.out, new RegExp(`- ${used.id}:`));
  assert.match(r.out, new RegExp(`WARN ${used.id}: used-price estimate`));
  assert.equal(validate(bikes, { PRICE_FAIL_DAYS: "100000" }).code, 0);
  assert.match(validate(real(), { PRICE_FAIL_DAYS: "abc" }).out, /must be numbers/); // a typo must not switch the gate off
});

test("validate: an offer's struck-through price must be its bike's headline price (critique 15 Oct N8)", () => {
  // The fixture offer, not offers.json: the live file may have no priced offer at all.
  const bikes = real();
  const o = { ...offersFixture.offers[0], regularPriceBDT: bikes.find((b) => b.id === offersFixture.offers[0].bikeIds[0])!.priceBDT };
  o.offerPriceBDT = o.regularPriceBDT - 10000;
  assert.equal(validate(bikes, {}, { offers: [o] }).code, 0);
  bikes.find((b) => b.id === o.bikeIds[0])!.priceBDT += 50;
  const r = validate(bikes, {}, { offers: [o] });
  assert.equal(r.code, 1);
  assert.match(r.out, /regularPriceBDT \d+ is not/);
});

test("validate: owner-experience text that narrates our sources fails; the same note in dataNote passes (critique 15 Oct N6)", () => {
  for (const [k, text] of [["quirks", "bikebd's spec table and review disagree on top speed."], ["braking", "Discs per the spec table."]] as const) {
    const bikes = real();
    bikes[0][k] = text;
    const r = validate(bikes);
    assert.equal(r.code, 1, k);
    assert.match(r.out, new RegExp(`${bikes[0].id}: owner-experience text names`));
  }
  const bn = real();
  const withBn = bn.find((b) => b.bn?.quirks)!;
  withBn.bn!.quirks = "bikebd-র স্পেক টেবিল আর রিভিউ মেলে না।";
  assert.equal(validate(bn).code, 1);
  const users = real();
  users[0].cons = [...users[0].cons, "Some users say the seat is hard"];
  assert.equal(validate(users).code, 1, '"users" is an internal word too');
  const ok = real();
  ok[0].dataNote = "bikebd's spec table and review disagree on top speed.";
  assert.equal(validate(ok).code, 0);
});

test("validate: engineOil needs an SAE grade, 0.5-4 L, and an https source that is also in sources", () => {
  const withOil = (edit: (o: EngineOil) => void) => {
    const bikes = real();
    const b = bikes.find((x) => x.engineOil)!;
    edit(b.engineOil!);
    return { id: b.id, ...validate(bikes) };
  };
  const cases: [(o: EngineOil) => void, string][] = [
    [(o) => (o.grade = "10W30"), "bad grade"],
    [(o) => (o.litres = 10), "litres 10 outside"],
    [(o) => (o.source = "http://example.com/manual.pdf"), "https URL"],
    [(o) => (o.source = "https://example.com/manual.pdf"), "also be listed in sources"],
  ];
  for (const [edit, msg] of cases) {
    const r = withOil(edit);
    assert.equal(r.code, 1, msg);
    assert.match(r.out, new RegExp(`${r.id}: engineOil: .*${msg}`));
  }
  assert.equal(withOil((o) => (o.grade = "10W-30 / 20W-40")).code, 0, "two grades the manual allows");
});

test("engineOilText: grade, spec and litres; Bangla digits for litres only", () => {
  const o = { grade: "10W-30", spec: "API SL, JASO MA2", litres: 1, litresWithFilter: 1.1 };
  assert.equal(engineOilText(o), "10W-30, API SL, JASO MA2, 1.0 L (1.1 L with filter)");
  assert.equal(engineOilText(o, "bn"), "10W-30, API SL, JASO MA2, ১.০ লিটার (ফিল্টারসহ ১.১ লিটার)");
  assert.equal(engineOilText({ grade: "20W-50", litres: 0.75, litresWithFilter: 0.75 }), "20W-50, 0.75 L");
});

test("validate: maintenance schedule checks source, kind, freeServices and ServiceType item keys", () => {
  const validSchedule = (url: string): MaintenanceSchedule => ({
    source: { title: "Owner's Manual", url, region: "IN", kind: "manual", checkedAt: "2026-12-19" },
    freeServices: [{ minKm: 500, maxKm: 750, maxDays: 45 }],
    items: { oilChange: { km: 5000, days: 120 }, airFilter: { km: 10000 } },
  });
  const withMaint = (edit: (m: MaintenanceSchedule, b: Bike) => void) => {
    const bikes = real();
    const b = bikes[0];
    b.maintenance = validSchedule(b.sources[0]);
    edit(b.maintenance, b);
    return { id: b.id, ...validate(bikes) };
  };
  assert.equal(withMaint(() => {}).code, 0);
  const badKey = withMaint((m) => { (m.items as Record<string, unknown>).oilFilterMagic = { km: 3000 }; });
  assert.equal(badKey.code, 1);
  assert.match(badKey.out, /unknown item key oilFilterMagic/);
  const badKind = withMaint((m) => { (m.source as unknown as Record<string, string>).kind = "blog"; });
  assert.equal(badKind.code, 1);
  assert.match(badKind.out, /bad source\.kind blog/);
  const uncitedUrl = withMaint((m) => { m.source.url = "https://example.com/other.pdf"; });
  assert.equal(uncitedUrl.code, 1);
  assert.match(uncitedUrl.out, /also be listed in sources/);
  assert.equal(periodicServiceIntervalKm({ serviceIntervalKm: 2500 }), 2500);
  const manual = validSchedule("https://example.com/m.pdf"); // India manual: does not replace the BD interval
  assert.equal(periodicServiceIntervalKm({ serviceIntervalKm: 2500, maintenance: manual }), 2500);
  assert.equal(periodicServiceIntervalKm({ serviceIntervalKm: 2500, maintenance: { ...manual, source: { ...manual.source, region: "BD" } } }), 5000);
  assert.equal(maintenanceIntervalText({ km: 5000, days: 120 }, "bn"), "৫,০০০ km বা ১২০ দিন");
});

test("no on-sale bike has a used asking price at or above its new price", () => {
  for (const b of bikes as { id: string; status: string; priceBDT: number; usedPrice?: { y1: number | null; y3: number | null } }[]) {
    if (b.status !== "on-sale") continue;
    for (const ask of [b.usedPrice?.y1, b.usedPrice?.y3]) if (ask) assert.ok(ask < b.priceBDT, `${b.id}: used ${ask} >= new ${b.priceBDT}`);
  }
});
