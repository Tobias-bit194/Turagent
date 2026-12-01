"use client";

import { tours } from "@/data/tours";
import TourCard from "./TourCard";
import { useLang } from "@/context/LanguageContext";
import { tourSearchText } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Props = {
  query?: string;
};

export default function Destinations({ query = "" }: Props) {
  const lang = useLang();
  const popularTours = tours.slice(0, 5);
  const normalized = query.toLocaleLowerCase();

  const filteredTours = query
    ? tours.filter((tour) => tourSearchText(tour).toLocaleLowerCase().includes(normalized))
    : popularTours;

  return (
    <section id="destinations" className="mb-3 scroll-mt-5">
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

      {filteredTours.length > 0 ? (
        <div className="grid grid-cols-5 gap-3">
          {filteredTours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-6 text-center text-[var(--muted)]">
          {txt(lang, "Hech qanday yo‘nalish topilmadi.", "Направления не найдены.", "No destinations found.")}
        </div>
      )}
    </section>
  );
}
