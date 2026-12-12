"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Lang } from "@/i18n/text";
import { txt } from "@/i18n/text";

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function TravelDatePicker({ value, lang, onChange, minValue }: { value: string; lang: Lang; onChange: (value: string) => void; minValue?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const parsed = value ? new Date(`${value}T12:00:00`) : new Date();
  const [month, setMonth] = useState(() => new Date(parsed.getFullYear(), parsed.getMonth(), 1));
  const [open, setOpen] = useState(false);
  const locale = lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US";
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2024, 0, 1 + index)));
  const firstWeekday = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const minimum = minValue ? new Date(`${minValue}T00:00:00`) : null;
  const previousMonthDisabled = Boolean(minimum && new Date(month.getFullYear(), month.getMonth(), 1) <= new Date(minimum.getFullYear(), minimum.getMonth(), 1));
  const selectedLabel = value ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(parsed) : txt(lang, "Sanani tanlang", "Выберите дату", "Choose a date");

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [open]);

  function shiftMonth(amount: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return <div className="editorial-date-picker" ref={rootRef}>
    <button type="button" className="editorial-date-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => { if (value) setMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1)); setOpen((current) => !current); }}>
      <span>{selectedLabel}</span><ChevronRight size={16} aria-hidden="true" />
    </button>
    {open && <div className="editorial-calendar" role="dialog" aria-label={txt(lang, "Kalendar", "Календарь", "Calendar")}>
      <div className="editorial-calendar-header">
        <button type="button" aria-label={txt(lang, "Oldingi oy", "Предыдущий месяц", "Previous month")} disabled={previousMonthDisabled} onClick={() => shiftMonth(-1)}><ChevronLeft size={18} /></button>
        <strong>{monthLabel}</strong>
        <button type="button" aria-label={txt(lang, "Keyingi oy", "Следующий месяц", "Next month")} onClick={() => shiftMonth(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="editorial-calendar-grid" role="grid">
        {weekdays.map((day, index) => <span key={`${day}-${index}`} className="editorial-calendar-weekday">{day}</span>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const dayValue = toIso(new Date(month.getFullYear(), month.getMonth(), day));
          const isDisabled = Boolean(minValue && dayValue < minValue);
          return <button key={dayValue} type="button" role="gridcell" disabled={isDisabled} aria-selected={value === dayValue} className={value === dayValue ? "is-selected" : ""} onClick={() => { onChange(dayValue); setOpen(false); }}>
            {day}
          </button>;
        })}
      </div>
      <div className="editorial-calendar-footer"><button type="button" onClick={() => { onChange(""); setOpen(false); }}>{txt(lang, "Tozalash", "Очистить", "Clear")}</button></div>
    </div>}
  </div>;
}
