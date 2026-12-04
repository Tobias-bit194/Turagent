import { FlightsProvider, ServicesProvider } from "@/context/CatalogContext";
import type { Metadata } from "next";

import Header from "@/features/header/Header";
import TripBuilderEntry from "@/features/trip-builder/TripBuilderEntry";
import { HomeFooter } from "@/features/home/EditorialSections";
import "./trip-builder.css";

export const metadata: Metadata = {
  title: "O‘z sayohatingizni yarating",
  description: "Luxury Trip namoyishi: parvoz, turar joy, transport va joylardan taxminiy sayohat yig‘ing. Narxlar namuna, bron va to‘lov yo‘q.",
  openGraph: {
    title: "O‘z sayohatingizni yarating | Luxury Trip",
    description: "Namuna sayohat konstrukturi. Haqiqiy bron qilinmaydi.",
    url: "/trip-builder",
  },
};

export default async function TripBuilderPage({ searchParams }: { searchParams: Promise<{ trip?: string | string[] }> }) {
  const { trip } = await searchParams;
  return (
    <div className="trip-builder-page">
      <Header />
      <FlightsProvider><ServicesProvider><TripBuilderEntry tripId={typeof trip === "string" ? trip : undefined} /></ServicesProvider></FlightsProvider>
      <HomeFooter />
    </div>
  );
}
