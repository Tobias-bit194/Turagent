import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Tour } from "@/types/tour";
import FavoriteButton from "@/features/favorites/FavoriteButton";

type Props = {
  tour: Tour;
  showBadge?: boolean;
  variant?: "compact" | "catalog" | "list";
};

export default function TourCard({
  tour,
  showBadge = false,
  variant = "compact",
}: Props) {
  const isCatalog = variant !== "compact";

  return (
    <div
      className={`group relative block overflow-hidden rounded-lg border border-[var(--line-gold)] text-white transition-colors hover:border-[var(--gold)] ${variant === "list" ? "h-[170px]" : isCatalog ? "h-[220px]" : "h-[140px]"}`}
    >
      <Link href={`/${tour.slug}`} aria-label={`${tour.name} sahifasini ko‘rish`} className="absolute inset-0 z-10" />
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
        style={{ backgroundImage: `url('${tour.image}')` }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

      {showBadge && tour.badge && (
        <span className="absolute left-2 top-2 rounded-full bg-[#f5c65b] px-3 py-1 text-[10px] font-semibold text-black">
          {tour.badge}
        </span>
      )}

      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={variant === "compact" ? 15 : 17} className={`absolute right-2 top-2 z-20 ${variant === "compact" ? "h-7 w-7" : "h-8 w-8"}`} />

      <div className={`absolute bottom-0 flex w-full items-end justify-between ${isCatalog ? "px-3 pb-10" : "p-3"}`}>
        <div className="min-w-0">
          <h3 className={`truncate font-medium ${isCatalog ? "text-[15px]" : "text-[13px]"}`}>
            <span className="mr-1">{tour.flag}</span>
            {tour.name}
          </h3>

          <p className="mt-1 truncate text-[10px] text-[#c3c7d0]">
            {tour.country}
          </p>
        </div>

        <div className="flex items-end gap-2">
          <div className="text-right">
            <p className="text-[10px] text-[#c3c7d0]">dan</p>
            <p className={`font-semibold ${isCatalog ? "text-[19px]" : "text-[15px]"}`}>
              ${tour.price.toLocaleString("en-US")}
            </p>
          </div>

          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5c65b] text-black">
            <ArrowRight size={15} />
          </span>
        </div>
      </div>
      {isCatalog && (
        <div className="absolute inset-x-3 bottom-0 flex h-9 items-center justify-between border-t border-white/25 text-[11px] text-[#e4e5e9]">
          <span>{tour.category}</span>
          <span>{tour.duration}</span>
        </div>
      )}
    </div>
  );
}
