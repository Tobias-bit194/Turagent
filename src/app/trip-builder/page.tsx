import { FlightsProvider, ServicesProvider } from "@/context/CatalogContext";
import type { Metadata } from "next";

import { CustomerHeader, CustomerFooter } from "@/features/layout/CustomerShell";
import TripBuilderEntry from "@/features/trip-builder/TripBuilderEntry";
import "./trip-builder.css";

export const metadata: Metadata = {
  title: "O‘z sayohatingizni yarating",
  description: "Luxury Trip bilan parvoz, turar joy va xizmatlarni tanlang, sayohatingizni saqlang va so‘rov yuboring.",
  openGraph: {
    title: "O‘z sayohatingizni yarating | Luxury Trip",
    description: "Shaxsiy sayohat rejasini tuzing va Luxury Trip’ga so‘rov yuboring.",
    url: "/trip-builder",
  },
};

export default async function TripBuilderPage({ searchParams }: { searchParams: Promise<{ trip?: string | string[] }> }) {
  const { trip } = await searchParams;
  return (
    <div className="trip-builder-page">
      <CustomerHeader section="trip-builder" />
      <FlightsProvider><ServicesProvider><TripBuilderEntry backendEnabled={Boolean(process.env.BACKEND_API_BASE_URL)} tripId={typeof trip === "string" ? trip : undefined} /></ServicesProvider></FlightsProvider>
      <CustomerFooter section="trip-builder" />
    </div>
  );
}
