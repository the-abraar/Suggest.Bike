import bikes from "@/data/bikes.json";
import guide from "@/data/guide.json";
import { absLabel, brakeLabel, CATEGORIES, formatBDT, fullName, mileageText } from "@/lib/bike-utils";
import { DEALERS } from "@/lib/dealers";
import { activeOffer, todayBD } from "@/lib/offers";
import { SITE } from "@/lib/site";
import type { Bike } from "@/lib/types";

// Full plain-text dump for AI agents (llmstxt.org), English only, built from src/data so it cannot drift from the pages.
export const dynamic = "force-static";

const COOLING = { air: "air-cooled", oil: "air- and oil-cooled", liquid: "liquid-cooled" };
const at = (rpm?: number) => (rpm ? ` at ${rpm} rpm` : "");

function bike(b: Bike, today: string) {
  const used = b.status === "used-only";
  const offer = activeOffer(b.id, today);
  const engine = b.ev
    ? `electric, ${b.ev.motorW} W motor, battery ${b.ev.batteryKWh} kWh, ${b.ev.battery}; claimed range ${b.ev.rangeKm} km, charge ${b.ev.chargeHours} h`
    : `${b.engine.cc}cc, ${b.engine.cylinders}-cylinder, ${b.engine.stroke}-stroke, ${COOLING[b.engine.cooling]}, ${b.engine.fuel === "fi" ? "fuel injection" : "carburettor"}`;
  return [
    `### ${fullName(b)}${b.variant ? ` (${b.variant})` : ""}`,
    `${SITE.url}/bikes/${b.id}/`,
    b.tagline,
    used
      ? `- Typical used price: ${formatBDT(b.priceBDT)}, editorial estimate; no longer sold new (as of ${b.priceAsOf}, source: ${b.priceSource})`
      : `- Price: ${formatBDT(b.priceBDT)} ex-showroom (as of ${b.priceAsOf}, source: ${b.priceSource})`,
    b.priceNote && `- Price note: ${b.priceNote}`,
    b.variants?.length && `- Other variants: ${b.variants.map((v) => `${v.name} ${formatBDT(v.priceBDT)} (source: ${v.priceSource})`).join("; ")}`,
    offer && `- Showroom offer ${offer.startsOn} to ${offer.endsOn}: ${offer.title} (source: ${offer.source.url ?? offer.source.name})`,
    b.availability === "unconfirmed" && "- Availability unconfirmed: the distributor does not list this model now, or its stock in Bangladesh is unproven.",
    `- Category: ${CATEGORIES[b.category].en}. Engine: ${engine}`,
    `- Power ${b.powerPS} PS${at(b.powerRpm)}, torque ${b.torqueNm} Nm${at(b.torqueRpm)}, ${b.gears ? `${b.gears} gears` : "automatic (CVT)"}${b.topSpeedKmh ? `, top speed ${b.topSpeedKmh} km/h` : ""}`,
    `- Real-world ${b.ev ? "range" : "mileage"}: ${mileageText(b)} (editorial estimate)`,
    `- Kerb weight ${b.weightKg} kg, seat height ${b.seatHeightMm} mm${b.groundClearanceMm ? `, ground clearance ${b.groundClearanceMm} mm` : ""}${b.ev ? "" : `, fuel tank ${b.fuelTankL} L`}`,
    `- Brakes ${brakeLabel(b)}, ${absLabel(b)}, ${b.tubeless ? "tubeless" : "tube"} tyres`,
    b.distributor && `- Distributor: ${b.distributor}${b.assembledInBD ? ", assembled in Bangladesh" : ""}`,
    "",
  ].filter((l) => typeof l === "string"); // drop the absent optional lines
}

/** guide.json as indented "key: value" lines, so a new field shows up without a code change. */
const dump = (v: unknown, pad = ""): string[] =>
  Array.isArray(v)
    ? v.flatMap((x) => (x && typeof x === "object" ? dump(x, pad + "  ").map((l, i) => (i ? l : `${pad}- ${l.trimStart()}`)) : [`${pad}- ${x}`]))
    : Object.entries(v as object).flatMap(([k, x]) => (x && typeof x === "object" ? [`${pad}${k}:`, ...dump(x, pad + "  ")] : [`${pad}${k}: ${x}`]));

export function GET() {
  const today = todayBD();
  const text = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `Everything behind ${SITE.url} as plain text, built from the site's data files on ${today}. Index of pages: ${SITE.url}/llms.txt`,
    `Prices are in Bangladeshi Taka (BDT, ৳) with Bangladeshi digit grouping: ৳2,85,000 is 285,000 Taka. Prices and specs are copied from the sources linked. Mileage and used prices are one editor's estimates, not measurements. Each bike page also has 11 ownership scores, parts and service prices, pros and cons. How every number is made: ${SITE.url}/method/. Fees, rules and prices change; not advice: ${SITE.url}/disclaimer/`,
    "",
    "## Bikes",
    "",
    ...(bikes as unknown as Bike[]).flatMap((b) => bike(b, today)),
    "## Official distributors",
    "",
    ...Object.entries(DEALERS).flatMap(([brand, d]) => [
      `### ${brand}: ${d.distributor}`,
      `- Website: ${d.site}`,
      d.locator && `- Showroom locator: ${d.locator}`,
      d.hotline && `- Hotline: ${d.hotline}`,
      d.service && `- Service: ${d.service}`,
      d.note && `- Note: ${d.note}`,
      `- Source: ${d.sourceUrl} (checked ${d.checked})`,
      "",
    ].filter((l) => typeof l === "string")),
    "## Ownership guide: BRTA registration, licence, rules and costs",
    "",
    ...Object.entries(guide).flatMap(([k, v]) => [`### ${k}`, ...(v && typeof v === "object" ? dump(v) : [String(v)]), ""]),
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
