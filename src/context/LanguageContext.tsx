"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { LANGUAGE_KEY, htmlLang, isLang, type Lang } from "@/i18n/text";

type LanguageValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageValue | null>(null);
const listeners = new Set<() => void>();
let currentLang: Lang | null = null;

function readLang(): Lang {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    // Keep Uzbek when storage cannot be read.
  }
  return "uz";
}

function getSnapshot() {
  if (currentLang === null) currentLang = readLang();
  return currentLang;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setLang(next: Lang) {
  currentLang = next;
  document.documentElement.lang = htmlLang(next);
  try {
    localStorage.setItem(LANGUAGE_KEY, next);
  } catch {
    // The chosen language still applies on this page.
  }
  listeners.forEach((listener) => listener());
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, () => "uz" as Lang);
  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLang must be used inside LanguageProvider");
  return context.lang;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
