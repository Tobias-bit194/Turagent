import type { Metadata } from "next";

import { CustomerHeader, CustomerFooter } from "@/features/layout/CustomerShell";
import DestinationsCatalog from "@/features/destinations/DestinationsCatalog";
import { getPageCopy, pageMetadata } from "@/services/api/pageCopy";
import "./destinations.css";

const metadata: Metadata = {
  title: "Yo‘nalishlar",
  description: "Luxury Trip sayohat yo‘nalishlarini qidiring, filtrlang va o‘zingizga mos turni tanlang.",
  openGraph: {
    title: "Yo‘nalishlar | Luxury Trip",
    description: "Luxury Trip sayohat yo‘nalishlarini qidiring, filtrlang va o‘zingizga mos turni tanlang.",
    url: "/destinations",
    images: [{
      url: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=1200",
      width: 1200,
      height: 630,
      alt: "Santorini manzarasi",
    }],
  },
};
export function generateMetadata() { return pageMetadata("/destinations", metadata); }

type Props = {
  searchParams: Promise<{ q?: string | string[]; category?: string | string[] }>;
};

export default async function DestinationsPage({ searchParams }: Props) {
  const [{ q, category }, copy] = await Promise.all([searchParams, getPageCopy("/destinations")]);
  const query = typeof q === "string" ? q : "";
  const categoryFilter = typeof category === "string" ? category : "";

  return (
    <div className="destinations-page">
      <CustomerHeader section="destinations" />
      <DestinationsCatalog key={JSON.stringify([query, categoryFilter])} initialQuery={query} initialCategory={categoryFilter} copy={copy} />
      <CustomerFooter section="destinations" />
    </div>
  );
}
