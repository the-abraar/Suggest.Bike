import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, fullName, productJsonLd } from "@/lib/bikes";
import { JsonLd } from "@/components/JsonLd";
import { ALL_IDS, getFullBike } from "@/lib/bikes.server";
import { RetiredBike } from "@/components/Moved";
import { MERGED_BIKES, RETIRED_BIKES, bikeMetadata, retiredMetadata } from "@/lib/curated";
import { BikeDetail } from "../../../bikes/[id]/BikeDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...ALL_IDS, ...RETIRED_BIKES].map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (RETIRED_BIKES.includes(id)) return retiredMetadata(id, "bn");
  const b = getFullBike(id);
  if (!b) return {};
  return bikeMetadata(b, "bn");
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (RETIRED_BIKES.includes(id)) return <RetiredBike to={MERGED_BIKES[id]} />;
  const bike = getFullBike(id);
  if (!bike) notFound();
  const product = productJsonLd(bike, "bn");
  return (
    <>
      {product && <JsonLd data={product} />}
      <JsonLd data={breadcrumbJsonLd("bn", [["সব বাইক", "/bikes/"], [fullName(bike), `/bikes/${bike.id}/`]])} />
      <BikeDetail bike={bike} />
    </>
  );
}
