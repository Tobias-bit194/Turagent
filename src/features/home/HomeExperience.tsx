"use client";

import Hero from "@/features/hero/Hero";
import { useState } from "react";
import SearchBar, { type TourSearch } from "@/features/search/SearchBar";
import Destinations from "@/features/destinations/Destinations";
import Categories from "@/features/categories/Categories";
import SpecialOffers from "@/features/offers/SpecialOffers";
import { useOfferTours } from "@/features/offers/useOfferTours";
import { useCompactLayout } from "@/features/layout/useCompactLayout";
import { TripBuilderPromo, HomeClosingBanner } from "./EditorialSections";
import MobileHome from "./MobileHome";
import type { PageCopy } from "@/services/api/pageCopy";

export default function HomeExperience({ query, copy }: { query: string; copy: PageCopy }) {
  const compact = useCompactLayout();
  const offers = useOfferTours();
  const [search, setSearch] = useState<TourSearch>({ destination: "", date: "", people: "2" });

  return <>
    {compact !== true && <main className="editorial-main desktop-home-content">
      <Hero copy={copy} />
      <SearchBar value={search} onChange={setSearch} />
      <Categories />
      <Destinations query={query} />
      <TripBuilderPromo />
      <SpecialOffers tours={offers.tours} />
      <HomeClosingBanner />
    </main>}
    {compact !== false && <MobileHome query={query} offers={offers} search={search} onSearchChange={setSearch} copy={copy} />}
  </>;
}
