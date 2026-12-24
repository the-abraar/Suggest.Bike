import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GOATCOUNTER_CODE, track } from "../src/lib/site";

const EVENTS = ["match-start", "compare-open", "cost-calc", "dealer-call", "official-site", "lang-toggle"];

test("the six measurement events are each sent from src/", () => {
  const src = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(join("src", f), "utf8")).join("\n");
  for (const name of EVENTS) assert.ok(src.includes(`track("${name}")`), name);
});

test("track() does nothing while GOATCOUNTER_CODE is empty", { skip: !!GOATCOUNTER_CODE }, (t) => {
  const timer = t.mock.method(globalThis, "setTimeout");
  for (const name of EVENTS) assert.doesNotThrow(() => track(name));
  assert.equal(timer.mock.callCount(), 0); // no retry loop waiting for a script that is never loaded
});
