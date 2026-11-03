import type { Metadata } from "next";

import Header from "@/features/header/Header";
import BookingsPageContent from "@/features/bookings/BookingsPageContent";

export const metadata: Metadata = {
  title: "Mening bronlarim | Luxury Travel",
  description: "Luxury Travel bronlar sahifasining namoyish versiyasi: sayohatlar, holatlar va tafsilotlar.",
  openGraph: {
    title: "Mening bronlarim | Luxury Travel",
    description: "Luxury Travel bronlar sahifasining namoyish versiyasi.",
    url: "/bookings",
    images: [{
      url: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200",
      width: 1200,
      height: 630,
      alt: "Sayohat manzarasi",
    }],
  },
};

export default function BookingsPage() {
  return (
    <>
      <Header />
      <BookingsPageContent />
    </>
  );
}
