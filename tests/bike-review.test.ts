// BikeBD catalogue parser and bikes.json matcher (scripts/bikebd-catalogue.ts, scripts/bike-review.ts). Trimmed live markup. No network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBrand, type Entry } from "../scripts/bikebd-catalogue";
import { build, matchBike } from "../scripts/bike-review";

const page = `
<div class="bw-bike-card" data-category="sports" data-price="273600" data-mileage="40">
  <a href="https://www.bikebd.com/price/bajaj-pulsar-n160"
     class="bw-bike-model-name">Bajaj Pulsar N160 Fi ABS <i></i></a><span class="bw-spec-item bw-spec-cc">164.82 cc</span></div>
<div class="bw-bike-card" data-category="commuter" data-price="0">
  <a href="https://www.bikebd.com/price/bajaj-freedom-125-ng04" class="bw-bike-model-name">BAJAJ FREEDOM 125 NG04</a></div>
<div class="bw-bike-card">
  <a href="https://www.bikebd.com/price/bajaj-pulsar-rs200" class="bw-bike-model-name">Bajaj Pulsar RS200</a> ৳ 400,000 (Expected)</div>
<a href="https://www.bikebd.com/price/bajaj-pulsar-ns-160"
   class="bw-disc-card" style="x"><span class="bw-disc-badge">Discontinued</span><h4 class="bw-disc-name">Bajaj Pulsar NS 160</h4>
   Last Recorded Price: <strong class="bw-disc-price-val">৳ 199,800</strong></a>`;

test("parseBrand reads on-sale, upcoming and discontinued cards", () => {
  const e = parseBrand(page, "bajaj");
  assert.deepEqual(e.map((x) => [x.slug, x.state, x.price]), [
    ["bajaj-pulsar-n160", "available", 273600],
    ["bajaj-freedom-125-ng04", "available", null], // on sale, price not out
    ["bajaj-pulsar-rs200", "upcoming", null],
    ["bajaj-pulsar-ns-160", "discontinued", 199800],
  ]);
  assert.equal(e[0].cc, 164.82);
  assert.equal(e[0].name, "Bajaj Pulsar N160 Fi ABS");
});

const entry = (slug: string, name: string, price: number | null, state: Entry["state"] = "available"): Entry => ({ brand: "bajaj", slug, name, price, cc: null, category: null, state });
const bike = (model: string, priceBDT: number, priceSource: string) => ({ id: "x", brand: "Bajaj", model, category: "street", status: "on-sale", priceBDT, priceAsOf: "2026-11", priceSource, sources: [], engine: { cc: 160 } });

test("matchBike trusts our own priceSource page, else picks the nearest-priced on-sale variant", () => {
  const es = [entry("new-bajaj-pulsar-n160", "New Bajaj Pulsar N160", 237000), entry("bajaj-pulsar-n160", "Bajaj Pulsar N160 Fi ABS", 273600), entry("bajaj-pulsar-n250", "Bajaj Pulsar N250", 330100)];
  const cited = matchBike(bike("Pulsar N160", 250000, "https://www.bikebd.com/price/new-bajaj-pulsar-n160"), es);
  assert.equal(cited.how, "cited");
  assert.equal(cited.primary?.slug, "new-bajaj-pulsar-n160");
  const named = matchBike(bike("Pulsar N160", 273600, "https://www.bajajauto.com/en-bd/bikes/pulsar-n160"), es);
  assert.equal(named.how, "name");
  assert.equal(named.primary?.slug, "bajaj-pulsar-n160");
  assert.equal(named.all.length, 2); // never the N250
  assert.equal(matchBike(bike("Avenger 160", 274000, "https://example.com"), es).how, "none");
});

test("build marks a BikeBD price our price note already mentions, so the page does not pre-fill it", () => {
  const es = [entry("bajaj-pulsar-n160", "Bajaj Pulsar N160", 250000)];
  const b = bike("Pulsar N160", 273600, "https://www.bikebd.com/price/bajaj-pulsar-n160");
  assert.equal(build([{ ...b, priceNote: "Regular price ৳2,73,600. BikeBD also showed an offer of ৳2,50,000." }], es, "").ours[0].noted, true);
  assert.equal(build([b], es, "").ours[0].noted, false);
});
