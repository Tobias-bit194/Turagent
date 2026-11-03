"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/context/FavoritesContext";

type Props = {
  slug: string;
  name: string;
  className?: string;
  iconSize?: number;
};

export default function FavoriteButton({ slug, name, className = "", iconSize = 18 }: Props) {
  const { ready, isFavorite, toggleFavorite } = useFavorites();
  const saved = ready && isFavorite(slug);

  return (
    <button
      type="button"
      disabled={!ready}
      aria-label={`${name} — ${saved ? "sevimlilardan olib tashlash" : "sevimlilarga qo‘shish"}`}
      aria-pressed={saved}
      title={saved ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleFavorite(slug); }}
      className={`flex items-center justify-center rounded-full border border-white/30 bg-black/60 text-white shadow-lg transition-colors hover:border-[#f5c65b] hover:text-[#f5c65b] disabled:opacity-60 ${className}`}
    >
      <Heart size={iconSize} fill={saved ? "#ef4444" : "none"} className={saved ? "text-[#ef4444]" : ""} />
    </button>
  );
}
