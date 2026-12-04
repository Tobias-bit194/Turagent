"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import HomeTourCard from "@/features/home/HomeTourCard";
import { useLang } from "@/context/LanguageContext";
import { tourSearchText } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Props = {
  query?: string;
};

export default function Destinations({ query = "" }: Props) {
  const { tours, loading, error: catalogError } = useTours();
  const lang = useLang();
  const popularTours = tours.slice(0, 5);
  const normalized = query.toLocaleLowerCase();

  const filteredTours = query
    ? tours.filter((tour) => tourSearchText(tour).toLocaleLowerCase().includes(normalized))
    : popularTours;

  return (
    <section id="destinations" className={`editorial-destinations scroll-mt-5 ${query ? "editorial-results" : ""}`}>
      {!query && (
        <div className="editorial-destination-intro">
          <p className="editorial-eyebrow">{txt(lang, "OMMABOP YO‘NALISHLAR", "ПОПУЛЯРНЫЕ НАПРАВЛЕНИЯ", "POPULAR DESTINATIONS")}</p>
          <h2>{txt(lang, "Eng mashhur yo‘nalishlar", "Самые популярные направления", "The most loved destinations")}</h2>
          <p>{txt(lang, "Sayohatchilar orasida eng ko‘p tanlanadigan manzillar bilan tanishing.", "Откройте направления, которые чаще всего выбирают путешественники.", "Explore destinations loved by travellers.")}</p>
          <Link className="editorial-text-link" href="/destinations">{txt(lang, "Barchasini ko‘rish", "Смотреть все", "View all")}<ArrowRight size={17} /></Link>
        </div>
      )}
      {query && (
        <div className="mb-3">
          <h2 className="text-lg font-semibold">
            {txt(lang, "Qidiruv natijalari", "Результаты поиска", "Search results")}: {query}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {txt(lang, `${filteredTours.length} ta yo‘nalish topildi`, `Найдено направлений: ${filteredTours.length}`, `${filteredTours.length} destinations found`)}
          </p>
        </div>
      )}

      <CatalogStatus layout={query ? "cards" : "home"} count={query ? 4 : 5} />
      {!loading && !catalogError && (filteredTours.length > 0 ? (
        <div className={query ? "editorial-results-grid" : "editorial-destination-grid"}>
          {filteredTours.map((tour) => (
            <HomeTourCard key={tour.id} tour={tour} />
          ))}
        </div>
      ) : (
        <div className="editorial-empty">
          {txt(lang, "Hech qanday yo‘nalish topilmadi.", "Направления не найдены.", "No destinations found.")}
        </div>
      ))}
    </section>
  );
}
