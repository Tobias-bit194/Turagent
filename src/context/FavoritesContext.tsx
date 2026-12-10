"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api } from "@/services/api/backend";
import { useDemoAuth } from "./DemoAuthContext";
import { useBackendResource } from "./useBackendResource";

const key = "luxury-travel-favorites";
type Favorites = { slugs: string[]; ready: boolean; isFavorite: (slug: string) => boolean; toggleFavorite: (slug: string) => void };
const Context = createContext<Favorites | null>(null);
const empty: string[] = [];

function getGuestFavorites(): string[] {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(values) ? [...new Set(values.filter((value): value is string => typeof value === "string"))] : [];
  } catch { return []; }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { profile, ready } = useDemoAuth();
  const [guest, setGuest] = useState<string[]>(empty);
  const favorites = useBackendResource<string[]>(profile ? "favorites" : null);
  const { reload } = favorites;
  const pending = useRef(new Set<string>());
  const userId = profile?.id;
  useEffect(() => {
    const sync = () => setGuest(getGuestFavorites());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!userId) return;
    const slugs = getGuestFavorites().filter((slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug));
    if (!slugs.length) return;
    let active = true;
    api<string[]>("favorites/merge", "POST", { slugs: slugs.slice(0, 250) }).then((saved) => {
      if (!active) return;
      const remaining = getGuestFavorites().filter((id) => !saved.includes(id));
      localStorage.setItem(key, JSON.stringify(remaining));
      setGuest(remaining);
      reload();
    }).catch(() => { /* The guest list is retained for a later retry. */ });
    return () => { active = false; };
  }, [userId, reload]);
  const slugs = profile ? favorites.data ?? empty : guest;
  return <Context.Provider value={{
    slugs, ready: ready && !favorites.loading, isFavorite: (slug) => slugs.includes(slug),
    toggleFavorite: (slug) => {
      if (!ready || pending.current.has(slug)) return;
      const remove = slugs.includes(slug);
      if (!profile) {
        const next = remove ? guest.filter((id) => id !== slug) : [...guest, slug];
        try { localStorage.setItem(key, JSON.stringify(next)); setGuest(next); }
        catch { window.alert("Saqlab bo‘lmadi."); }
        return;
      }
      pending.current.add(slug);
      void api("favorites/" + slug, remove ? "DELETE" : "PUT").then(reload)
        .catch(() => window.alert("O‘zgarishni saqlab bo‘lmadi.")).finally(() => pending.current.delete(slug));
    },
  }}>{children}</Context.Provider>;
}

export function useFavorites() {
  const context = useContext(Context);
  if (!context) throw new Error("Favorites provider required");
  return context;
}
