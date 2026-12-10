import type { Metadata } from "next";

import { CustomerHeader, CustomerFooter } from "@/features/layout/CustomerShell";
import OffersCatalog from "@/features/offers/OffersCatalog";
import { getPageCopy, pageMetadata } from "@/services/api/pageCopy";
import "./special-offers.css";

const metadata: Metadata = {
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
export function generateMetadata() { return pageMetadata("/special-offers", metadata); }

export default async function SpecialOffersPage() {
  const copy = await getPageCopy("/special-offers");
  return (
    <div className="special-offers-page">
      <CustomerHeader section="special-offers" />
      <OffersCatalog copy={copy} />
      <CustomerFooter section="special-offers" />
    </div>
  );
}
