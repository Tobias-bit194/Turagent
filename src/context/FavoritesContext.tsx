"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { tours } from "@/data/tours";

const STORAGE_KEY = "luxury-travel-favorites";
const validSlugs = new Set(tours.map((tour) => tour.slug));
const serverSlugs: string[] = [];
const listeners = new Set<() => void>();
let currentSlugs: string[] | null = null;

type FavoritesContextValue = {
  slugs: string[];
  ready: boolean;
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readFavorites(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return [...new Set(stored.filter((slug): slug is string => typeof slug === "string" && validSlugs.has(slug)))];
  } catch {
    return [];
  }
}

function getSnapshot() {
  if (currentSlugs === null) currentSlugs = readFavorites();
  return currentSlugs;
}

function getServerSnapshot() {
  return serverSlugs;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  currentSlugs = readFavorites();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", syncFromStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", syncFromStorage);
  };
}

function toggleFavorite(slug: string) {
  if (!validSlugs.has(slug)) return;
  const current = getSnapshot();
  currentSlugs = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSlugs));
  } catch {
    // Favorites still work in this tab if storage is unavailable.
  }
  notify();
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const slugs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <FavoritesContext.Provider value={{
      slugs,
      ready: slugs !== serverSlugs,
      isFavorite: (slug) => slugs.includes(slug),
      toggleFavorite,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider");
  return context;
}
