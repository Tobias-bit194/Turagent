import type { Metadata } from "next";

import Header from "@/features/header/Header";
import Hero from "@/features/hero/Hero";
import SearchBar from "@/features/search/SearchBar";
import Destinations from "@/features/destinations/Destinations";
import Categories from "@/features/categories/Categories";
import SpecialOffers from "@/features/offers/SpecialOffers";

export const metadata: Metadata = {
  title: "Bosh sahifa",
  description:
    "Luxury Travel bilan dunyo bo‘ylab eng yaxshi sayohatlarni toping.",
};

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({
  searchParams,
}: Props) {
  const { q } = await searchParams;

  return (
    <>
      <Header />

      <main className="mx-auto w-[calc(100%-100px)]">
        <Hero />
        <SearchBar />
        <Destinations query={q || ""} />
        <Categories />
        <SpecialOffers />
      </main>
    </>
  );
}
