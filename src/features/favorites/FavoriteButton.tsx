"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/context/FavoritesContext";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

type Props = {
  slug: string;
  name: string;
  className?: string;
  iconSize?: number;
};

export default function FavoriteButton({ slug, name, className = "", iconSize = 18 }: Props) {
  const { ready, isFavorite, toggleFavorite } = useFavorites();
  const lang = useLang();
  const saved = ready && isFavorite(slug);
  const action = saved
    ? txt(lang, "sevimlilardan olib tashlash", "убрать из избранного", "remove from favorites")
    : txt(lang, "sevimlilarga qo‘shish", "добавить в избранное", "add to favorites");

  return (
    <button
      type="button"
      disabled={!ready}
      aria-label={`${name} — ${action}`}
      aria-pressed={saved}
      title={action}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleFavorite(slug); }}
      className={`flex items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--foreground)] shadow-[var(--control-shadow)] transition-colors hover:bg-[var(--selected)] hover:text-[var(--accent)] disabled:opacity-60 aria-pressed:bg-[var(--favorite-selected)] ${className}`}
    >
      <Heart size={iconSize} className={saved ? "fill-current text-[var(--favorite-active)]" : undefined} />
    </button>
  );
}
