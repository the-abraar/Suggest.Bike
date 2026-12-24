"use client";

import Link from "@/components/LangLink";
import { useLang, useTx } from "@/lib/i18n";
import { langHref } from "@/lib/site";

/**
 * Static stand-in for a page that was live and is gone: old links and bookmarks land here and move on. `to` is the bike
 * that now lists this one as a variant; without it the reader goes to the bike list.
 */
export function RetiredBike({ to }: { to?: string }) {
  const { lang } = useLang();
  const tx = useTx();
  const href = to ? `/bikes/${to}/` : "/bikes/";
  return (
    <div className="container-x grid min-h-[60vh] place-items-center text-center">
      {/* React hoists this into <head>, so the exported HTML redirects without JS. */}
      <meta httpEquiv="refresh" content={`0; url=${langHref(href, lang)}`} />
      <div>
        <h1 className="text-[24px] font-semibold text-ink">
          {to ? tx("This bike moved to its model page.", "এই বাইকটি এখন মডেলের পাতায়।") : tx("This bike is no longer listed.", "এই বাইকটি আর তালিকায় নেই।")}
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          {to
            ? tx("Each model now has one page that lists all its variants and their prices.", "প্রতিটি মডেলের এখন একটাই পাতা, সেখানে সব ভ্যারিয়েন্ট আর দাম আছে।")
            : tx("We removed this old used-only model because its price and parts could not be checked.", "পুরনো এই মডেলের দাম আর পার্টস যাচাই করা যায়নি, তাই এটি সরিয়ে দিয়েছি।")}
        </p>
        <div className="mt-6 flex justify-center">
          <Link href={href} className="btn-primary">
            {to ? tx("Go to the bike", "বাইকটি দেখুন") : tx("See all bikes", "সব বাইক দেখুন")}
          </Link>
        </div>
      </div>
    </div>
  );
}
