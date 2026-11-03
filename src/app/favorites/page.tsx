import type { Metadata } from "next";

import Header from "@/features/header/Header";
import FavoritesPageContent from "@/features/favorites/FavoritesPageContent";

export const metadata: Metadata = {
  title: "Sevimli yo‘nalishlar",
  description: "Luxury Travel sayohat yo‘nalishlarini saqlang va sevimli turlaringizni bir joyda ko‘ring.",
  openGraph: {
    title: "Sevimli yo‘nalishlar | Luxury Travel",
    description: "Luxury Travel sayohat yo‘nalishlarini saqlang va sevimli turlaringizni bir joyda ko‘ring.",
    url: "/favorites",
    images: [{
      url: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=1200",
      width: 1200,
      height: 630,
      alt: "Santorini manzarasi",
    }],
  },
};

export default function FavoritesPage() {
  return (
    <>
      <Header />
      <FavoritesPageContent />
    </>
  );
}
