import type { Metadata } from "next";

import Header from "@/features/header/Header";
import TripBuilderPageContent from "@/features/trip-builder/TripBuilderPageContent";

export const metadata: Metadata = {
  title: "O‘z sayohatingizni yarating",
  description: "Luxury Trip namoyishi: parvoz, turar joy, transport va joylardan taxminiy sayohat yig‘ing. Narxlar namuna, bron va to‘lov yo‘q.",
  openGraph: {
    title: "O‘z sayohatingizni yarating | Luxury Trip",
    description: "Namuna sayohat konstrukturi. Haqiqiy bron qilinmaydi.",
    url: "/trip-builder",
  },
};

export default function TripBuilderPage() {
  return (
    <>
      <Header />
      <TripBuilderPageContent />
    </>
  );
}
