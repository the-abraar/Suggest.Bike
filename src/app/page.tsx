import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { langAlternates, SITE } from "@/lib/site";
import { HomeView } from "./HomeView";

export const metadata: Metadata = {
  alternates: langAlternates("/"),
};

export default function Page() {
  return (
    <>
      {/* Google's site name in results; read from the domain's home page only */}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/` }} />
      <HomeView />
    </>
  );
}
