"use client";

import { Moon, Sun } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

type Theme = "dark" | "light";

export default function ThemeToggle() {
  const lang = useLanguage().lang;
  const label = txt(lang, "Rang mavzusini almashtirish", "Сменить тему", "Switch color theme");
  function changeTheme(nextTheme: Theme) {
    document.documentElement.dataset.theme = nextTheme;

    try {
      localStorage.setItem("luxury-travel-theme", nextTheme);
    } catch {
      // The selected theme still applies for this page when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => changeTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")}
      className="icon-toggle flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--hover)]"
    >
      <Moon aria-hidden="true" className="theme-icon-moon" size={19} />
      <Sun aria-hidden="true" className="theme-icon-sun" size={19} />
    </button>
  );
}
