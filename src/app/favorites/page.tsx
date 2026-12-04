import type { Metadata } from "next";

import CustomerShell from "@/features/layout/CustomerShell";
import FavoritesPageContent from "@/features/favorites/FavoritesPageContent";

export const metadata: Metadata = {
  title: "Sevimli yo‘nalishlar",
  description: "Luxury Trip sayohat yo‘nalishlarini saqlang va sevimli turlaringizni bir joyda ko‘ring.",
  openGraph: {
    title: "Sevimli yo‘nalishlar | Luxury Trip",
    description: "Luxury Trip sayohat yo‘nalishlarini saqlang va sevimli turlaringizni bir joyda ko‘ring.",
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
    <CustomerShell section="favorites">
      <FavoritesPageContent />
    </CustomerShell>
  );
}
