import type { Metadata } from "next";

import Header from "@/features/header/Header";
import DestinationsCatalog from "@/features/destinations/DestinationsCatalog";
import { HomeFooter } from "@/features/home/EditorialSections";
import "./destinations.css";

export const metadata: Metadata = {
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

type Props = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function DestinationsPage({ searchParams }: Props) {
  const { q = "", category = "" } = await searchParams;

  return (
    <div className="destinations-page">
      <Header />
      <DestinationsCatalog key={`${q}|${category}`} initialQuery={q} initialCategory={category} />
      <HomeFooter />
    </div>
  );
}
