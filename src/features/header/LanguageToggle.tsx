"use client";

import { useEffect, useRef, useState } from "react";
import { Languages } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { languageOptions, txt } from "@/i18n/text";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const label = txt(lang, "Tilni almashtirish", "Сменить язык", "Change language");

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        className="icon-toggle flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--hover)]"
      >
        <Languages aria-hidden="true" size={19} />
      </button>
      {open && (
        <div role="listbox" aria-label={label} className="absolute right-0 top-12 z-50 w-[168px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] p-1.5 text-[var(--foreground)] shadow-2xl">
          {languageOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              role="option"
              aria-selected={lang === option.id}
              onClick={() => { setLang(option.id); setOpen(false); }}
              className={`flex h-10 w-full items-center rounded-lg px-3 text-left text-[15px] ${lang === option.id ? "bg-[var(--selected)] font-semibold text-[var(--accent)]" : "hover:bg-[var(--hover)]"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
