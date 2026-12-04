import type { Metadata } from "next";

import Header from "@/features/header/Header";
import OffersCatalog from "@/features/offers/OffersCatalog";
import { HomeFooter } from "@/features/home/EditorialSections";
import "./special-offers.css";

export const metadata: Metadata = {
  title: "Maxsus takliflar",
  description: "Luxury Trip sayohat takliflarini yo‘nalish va tur bo‘yicha ko‘ring, narxiga qarab saralang.",
  openGraph: {
    title: "Maxsus takliflar | Luxury Trip",
    description: "Luxury Trip sayohat takliflarini yo‘nalish va tur bo‘yicha ko‘ring, narxiga qarab saralang.",
    url: "/special-offers",
    images: [{
      url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200",
      width: 1200,
      height: 630,
      alt: "Maldiv orollari manzarasi",
    }],
  },
};

export default function SpecialOffersPage() {
  return (
    <div className="special-offers-page">
      <Header />
      <OffersCatalog />
      <HomeFooter />
    </div>
  );
}
