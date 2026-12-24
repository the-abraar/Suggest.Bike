/** Prefilled GitHub issue: a feedback path for phones with no mail client. Needs a GitHub account. */
export const issueUrl = (title: string, body = "") =>
  `https://github.com/the-abraar/Suggest.Bike/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;

export const SITE = {
  name: "Suggest.Bike",
  url: "https://suggest.bike",
  // Inbox for price corrections and feedback. Create this mailbox before launch (see docs/Todo_owner.md).
  contactEmail: "hello@suggest.bike",
  description:
    "Bangladesh's motorcycle decision engine — find the right bike for your budget, compare real-world mileage, parts prices, mechanic familiarity and true monthly cost.",
  editor: "Abrar (The-Abraar)",
};

/**
 * Formspree JSON endpoint (https://formspree.io/f/xxxx). Empty: feedback opens a prefilled email and spotlight comments are closed.
 * The privacy page names Formspree as the processor of commenters' names and emails (tests/report.test.ts), so another service means updating it too.
 */
export const FORM_ENDPOINT: string = "https://formspree.io/f/mzegyprq";

/** WhatsApp number in international digits only (e.g. "8801XXXXXXXXX"). Empty: no WhatsApp link is shown. See Todo_owner.md. */
export const WHATSAPP: string = "8801327045005";

/** wa.me chat link with a prefilled message, or "" when WHATSAPP is not set. */
export const whatsappUrl = (text: string) => (WHATSAPP ? `https://wa.me/${WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(text)}` : "");

/** GoatCounter site code (the "xxx" in xxx.goatcounter.com). Empty: no analytics script is loaded. See docs/Todo_owner.md. */
export const GOATCOUNTER_CODE: string = "suggestbike";

/**
 * Count a GoatCounter event (or, with `event` false, a page view). The async count.js may not have loaded yet, so this
 * retries for 10 s and then gives up: blocked. With no GOATCOUNTER_CODE there is no script to wait for, so it does nothing.
 */
export function track(path: string, event = true, tries = GOATCOUNTER_CODE ? 20 : 0) {
  const gc = (globalThis as { goatcounter?: { count?: (o: { path: string; event: boolean }) => void } }).goatcounter;
  if (gc?.count) gc.count({ path, event });
  else if (tries > 0) setTimeout(() => track(path, event, tries - 1), 500);
}

// EN paths that have a server-rendered Bangla twin under /bn/ (Decision 8 in docs/new_judge.md).
const BN_TWIN = /^\/(?:(?:(?:bikes|compare|guide|maintenance|spotlight)(?:\/[^/]+)?|best\/[^/]+|r\/[^/]+|owner|match|cost|dealers|method|about|changes|privacy|terms|disclaimer|saved|feedback|brta-registration-cost-2026|150cc-price-list)\/?)?$/;

/** Internal href in `lang`: adds or strips the /bn prefix, keeping ?query and #hash. Pages without a Bangla twin keep the English URL. */
export function langHref(href: string, lang: "en" | "bn"): string {
  if (!href.startsWith("/")) return href;
  const cut = href.search(/[?#]/);
  const path = cut < 0 ? href : href.slice(0, cut);
  const rest = cut < 0 ? "" : href.slice(cut);
  // Collapse a leading run of slashes, backslashes or tabs/newlines: "/bn//evil.example/" must not become the protocol-relative "//evil.example/".
  const en = path.replace(/^\/bn(?=[/\\]|$)/, "").replace(/^[/\\\t\n\r]+/, "/") || "/";
  if (lang === "en" || !BN_TWIN.test(en)) return en + rest;
  return (en === "/" ? "/bn/" : `/bn${en}`) + rest;
}

/** True when `href` resolves to the same origin as `base` (the current page); guards client-side navigation. */
export function sameOrigin(href: string, base: string): boolean {
  try {
    return new URL(href, base).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

/** Canonical + hreflang (en, bn, x-default) for an EN path and its /bn/ twin. */
export function langAlternates(enPath: string, lang: "en" | "bn" = "en") {
  const bn = langHref(enPath, "bn");
  return { canonical: lang === "bn" ? bn : enPath, languages: { en: enPath, bn, "x-default": enPath } };
}

/** Site-wide share image (app/og.png/route.tsx); bike pages use their own /bikes/<id>/og.png. */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Suggest.Bike — find the right motorcycle in Bangladesh" };
/** Next replaces (not merges) a parent's openGraph, so pages that set one spread this first. */
export const OG_BASE = { siteName: SITE.name, type: "website" as const, locale: "en_BD", images: [OG_IMAGE] };
/** Bangla share image, rendered after the build by scripts/bn-og.mts (deploy step); bike pages use /bn/bikes/<id>/og.png. */
const OG_IMAGE_BN = { url: "/bn/og.png", width: 1200, height: 630, alt: "Suggest.Bike — বাংলাদেশে সঠিক মোটরসাইকেল খুঁজুন" };
export const OG_BN = { ...OG_BASE, locale: "bn_BD", images: [OG_IMAGE_BN] };
