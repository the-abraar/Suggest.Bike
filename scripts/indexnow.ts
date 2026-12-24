// Prints the IndexNow payload for the URLs this build adds, changes or removes: the live sitemap against out/sitemap.xml.
// Prints nothing when they match. deploy.yml runs it before publishing and posts the payload to api.indexnow.org after.
// The key is public by design: IndexNow checks it against public/<key>.txt. Usage: tsx scripts/indexnow.ts
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const KEY = "ed54e48e1755a265477bec8c960c3b0f";

const rows = (xml: string) => new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] ?? ""]));

/** URLs that are new, have another lastmod, or are gone. A page without a lastmod counts only when added or removed. */
export function changedUrls(live: string, built: string) {
  const [a, b] = [rows(live), rows(built)];
  if (!a.size || !b.size) throw new Error("a sitemap has no <loc>"); // an error page would otherwise report every URL as changed
  return [...new Set([...a.keys(), ...b.keys()])].filter((u) => a.get(u) !== b.get(u));
}

async function main() {
  const built = readFileSync("out/sitemap.xml", "utf8");
  const { origin, host } = new URL([...rows(built).keys()][0]);
  const res = await fetch(`${origin}/sitemap.xml`);
  if (!res.ok) throw new Error(`live sitemap: HTTP ${res.status}`);
  const urlList = changedUrls(await res.text(), built);
  console.error(`indexnow: ${urlList.length} changed URLs`);
  if (urlList.length) console.log(JSON.stringify({ host, key: KEY, urlList }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(); // a rejection exits 1
