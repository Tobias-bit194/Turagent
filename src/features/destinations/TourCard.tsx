"use client";

import Link from "next/link";
import Image from "@/features/catalog/SafeImage";
import { ArrowRight } from "lucide-react";
import { Tour } from "@/types/tour";
import FavoriteButton from "@/features/favorites/FavoriteButton";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Props = {
  tour: Tour;
  showBadge?: boolean;
  variant?: "compact" | "catalog" | "list";
  imageClassName?: string;
};

export default function TourCard({
  tour,
  showBadge = false,
  variant = "compact",
  imageClassName = "transition-transform duration-300 group-hover:scale-110",
}: Props) {
  const lang = useLang();
  const view = localizeTour(tour, lang);
  const isCatalog = variant !== "compact";

  return (
    <div
      className={`group relative block overflow-hidden rounded-lg border border-[var(--line-gold)] text-white transition-colors hover:border-[var(--gold)] ${variant === "list" ? "h-[170px]" : isCatalog ? "h-[220px]" : "h-[140px]"}`}
    >
      <Link href={`/${tour.slug}`} aria-label={txt(lang, `${view.name} sahifasini ko‘rish`, `Открыть страницу: ${view.name}`, `View ${view.name}`)} className="absolute inset-0 z-10" />
      <Image src={tour.image} alt="" fill sizes="(max-width: 900px) 50vw, 25vw" className={`object-cover ${imageClassName}`} style={{ objectPosition: "var(--home-photo-position, center)" }} />

      <div className="absolute inset-0 bg-gradient-to-t from-[#121716] via-[#121716]/30 to-transparent" />

      {showBadge && tour.badge && (
        <span className="absolute left-2 top-2 rounded-full bg-[#1F7071] px-3 py-1 text-[12px] font-semibold text-[#FFFFFF]">
          {view.badge}
        </span>
      )}

      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={variant === "compact" ? 15 : 17} className={`absolute right-2 top-2 z-20 ${variant === "compact" ? "h-7 w-7" : "h-8 w-8"}`} />

      <div className={`absolute bottom-0 flex w-full items-end justify-between ${isCatalog ? "px-3 pb-10" : "p-3"}`}>
        <div className="min-w-0">
          <h3 className={`truncate font-medium ${isCatalog ? "text-[17px]" : "text-[15px]"}`}>
            <span className="mr-1">{tour.flag}</span>
            {view.name}
          </h3>

          <p className="mt-1 truncate text-[12px] text-[#D4F3F3]">
            {view.country}
          </p>
        </div>

        <div className="flex items-end gap-2">
          <div className="text-right">
            <p className="text-[12px] text-[#D4F3F3]">{txt(lang, "dan", "от", "from")}</p>
            <p className={`font-semibold ${isCatalog ? "text-[21px]" : "text-[17px]"}`}>
              ${tour.price.toLocaleString("en-US")}
            </p>
          </div>

          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1F7071] text-[#FFFFFF]">
            <ArrowRight size={15} />
          </span>
        </div>
      </div>
      {isCatalog && (
        <div className="absolute inset-x-3 bottom-0 flex h-9 items-center justify-between border-t border-white/25 text-[13px] text-[#D4F3F3]">
          <span>{view.category}</span>
          <span>{view.duration}</span>
        </div>
      )}
    </div>
  );
}
