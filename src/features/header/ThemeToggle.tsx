"use client";

import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export default function ThemeToggle() {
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
      aria-label="Rang mavzusini almashtirish"
      title="Rang mavzusini almashtirish"
      onClick={() => changeTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-gold)] bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--hover)]"
    >
      <Moon aria-hidden="true" className="theme-icon-moon" size={19} />
      <Sun aria-hidden="true" className="theme-icon-sun" size={19} />
    </button>
  );
}
