import type { Metadata } from "next";

import "./editorial.css";
import { TripBuilderPromo, HomeFooter, HomeClosingBanner } from "@/features/home/EditorialSections";

import Header from "@/features/header/Header";
import Hero from "@/features/hero/Hero";
import SearchBar from "@/features/search/SearchBar";
import Destinations from "@/features/destinations/Destinations";
import Categories from "@/features/categories/Categories";
import SpecialOffers from "@/features/offers/SpecialOffers";

export const metadata: Metadata = {
  title: "Bosh sahifa",
  description:
    "Luxury Trip bilan dunyo bo‘ylab eng yaxshi sayohatlarni toping.",
};

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({
  searchParams,
}: Props) {
  const { q } = await searchParams;

  return (
    <div className="editorial-home">
      <Header />

      <main className="editorial-main">
        <Hero />
        <SearchBar />
        <Categories />
        <Destinations query={q || ""} />
        <TripBuilderPromo />
        <SpecialOffers />
        <HomeClosingBanner />
      </main>
      <HomeFooter />
    </div>
  );
}
