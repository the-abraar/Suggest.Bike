// The IndexNow deploy ping sends only changed URLs, and its key file is published. Run: npm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KEY, changedUrls } from "../scripts/indexnow";

const map = (...rows: [string, string?][]) =>
  `<urlset>${rows.map(([u, d]) => `<url>\n<loc>https://x.test/${u}</loc>\n${d ? `<lastmod>${d}</lastmod>\n` : ""}<priority>1</priority>\n</url>`).join("\n")}</urlset>`;

test("indexnow: added, re-dated and removed URLs are sent; unchanged ones are not", () => {
  const live = map(["same", "2026-12-01"], ["moved", "2026-12-01"], ["gone"], ["undated"]);
  const built = map(["same", "2026-12-01"], ["moved", "2026-12-24"], ["undated"], ["new"]);
  assert.deepEqual(changedUrls(live, built).sort(), ["gone", "moved", "new"].map((u) => `https://x.test/${u}`));
  assert.deepEqual(changedUrls(live, live), []);
});

test("indexnow: a page that is not a sitemap throws instead of reporting every URL", () => {
  assert.throws(() => changedUrls("<html>404</html>", map(["a"])));
});

test("indexnow: public/<key>.txt holds the key", () => {
  assert.equal(readFileSync(`public/${KEY}.txt`, "utf8"), KEY);
});
