import { LANDING_PATHS, landingLabel } from "@/lib/best";
import { BIKES, fullName } from "@/lib/bikes";
import { pairSlug, popularPairs } from "@/lib/curated";
import { POSTS } from "@/lib/maintenance-posts";
import { SITE } from "@/lib/site";
import { SPOTLIGHTS } from "@/lib/spotlight-posts";

// llmstxt.org index for AI agents. Lists the sitemap's English pages; tests/seo.test.ts fails if a sitemap page is missing here.
export const dynamic = "force-static";

/** The sitemap's fixed pages, with the label an agent reads. */
const PAGES: [path: string, label: string][] = [
  ["", "Home: quick pick of the top 3 bikes for a budget and riding style"],
  ["match/", "Bike matchmaker: a short quiz that ranks every bike for you"],
  ["bikes/", "All bikes: filter by style, budget, brand, ABS, fuel injection and seat height"],
  ["compare/", "Compare up to 3 bikes side by side"],
  ["cost/", "True monthly cost of owning a bike: fuel, service, parts, BRTA, insurance; cash vs EMI vs loan"],
  ["changes/", "Bike price changes in Bangladesh, month by month"],
  ["guide/", "Buyer's guide: BRTA registration cost, licence, the 375cc rule, road rules, used-bike checklist"],
  ["guide/motorcycle-fines/", "Motorcycle fines in Bangladesh (Road Transport Act 2018)"],
  ["guide/speed-limits/", "Motorcycle speed limits in Bangladesh (BRTA 2024 guideline)"],
  ["guide/driving-licence/", "Motorcycle driving licence in Bangladesh: steps and BRTA fees"],
  ["guide/e-fines/", "Dhaka traffic e-fines from AI cameras, and fake fine SMS"],
  ["owner/", "New bike? What to do first: break-in, basic checks, registration, accessories"],
  ["maintenance/", "Bike maintenance guides: do the basics yourself"],
  ["spotlight/", "Bike spotlights: five bikes a week, each the best at one thing"],
  ["dealers/", "Official motorcycle distributors in Bangladesh: showroom locators and hotlines"],
  ["method/", "Method: how every number is made, and which ones are editorial estimates"],
  ["about/", "How we rate bikes"],
  ["feedback/", "Report a wrong price or anything else"],
  ["privacy/", "Privacy policy"],
  ["terms/", "Terms of use"],
  ["disclaimer/", "Disclaimer"],
];

const link = (path: string, label: string) => `- [${label}](${SITE.url}/${path})`;

export function GET() {
  const used = BIKES.filter((b) => b.status === "used-only").length;
  const text = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `${SITE.name} is a buying guide for motorcycles and scooters in Bangladesh, in English and Bangla (every page below has a Bangla twin under ${SITE.url}/bn/). It covers ${BIKES.length} bikes (${BIKES.length - used} sold new, ${used} used-only) with ex-showroom prices in Taka (BDT) from linked sources, specs, editorial mileage and ownership scores, plus BRTA registration costs, licence rules and the official distributors.`,
    "",
    `Every bike's price and key specs, the dealers and the ownership guide as one plain-text file: ${SITE.url}/llms-full.txt`,
    "",
    "## Pages",
    ...PAGES.map(([p, label]) => link(p, label)),
    "",
    "## Best-bike lists and price guides",
    ...LANDING_PATHS.map((p) => link(p.slice(1), landingLabel(p, "en"))),
    "",
    "## Bikes",
    ...BIKES.map((b) => link(`bikes/${b.id}/`, fullName(b))),
    "",
    "## Popular comparisons",
    ...popularPairs().map(([a, b]) => link(`compare/${pairSlug(a.id, b.id)}/`, `${fullName(a)} vs ${fullName(b)}`)),
    "",
    "## Maintenance guides",
    ...POSTS.map((p) => link(`maintenance/${p.slug}/`, p.title[0])),
    "",
    "## Bike spotlights",
    ...SPOTLIGHTS.map((s) => link(`spotlight/${s.slug}/`, s.title[0])),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
