"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { localizeTour, phrase } from "@/i18n/content";
import MobileSheet from "@/features/layout/MobileSheet";
import ThemedSelect from "@/features/layout/ThemedSelect";
import { peopleCount, txt } from "@/i18n/text";
import {
  MapPin,
  CalendarDays,
  Users,
  Search,
} from "lucide-react";

export type TourSearch = { destination: string; date: string; people: string };

export default function SearchBar({ mobile = false, value, onChange }: {
  mobile?: boolean;
  value: TourSearch;
  onChange: (value: TourSearch) => void;
}) {
  const router = useRouter();
  const lang = useLang();
  const { tours } = useTours();

  const { destination, date, people } = value;
  const [open, setOpen] = useState(false);

  function handleSearch() {
    const params = new URLSearchParams();

    if (destination) {
      params.set("q", destination);
    }

    if (date) {
      params.set("date", date);
    }

    params.set("people", people);

    setOpen(false);
    router.push(`/home?${params.toString()}#${mobile ? "mobile-destinations" : "destinations"}`);
  }

  const searchLabel = txt(lang, "Tur qidirish", "Поиск тура", "Search tours");
  const destinationOptions = mobile
    ? tours.map((tour) => ({ value: tour.name, label: localizeTour(tour, lang).name }))
    : [
        { value: "Dubai", label: "Dubai" },
        { value: "Istanbul", label: "Istanbul" },
        { value: "Bali", label: "Bali" },
        { value: "Santorini", label: "Santorini" },
        { value: "Bangkok", label: "Bangkok" },
        { value: "Maldiv", label: phrase(lang, "Maldiv orollari") },
        { value: "Parij", label: phrase(lang, "Parij") },
        { value: "Tokio", label: phrase(lang, "Tokio") },
      ];
  const fields = (
      <form className="editorial-search-row" onSubmit={(event) => { event.preventDefault(); handleSearch(); }}>
        <div className="editorial-search-field">
          <MapPin className="text-[var(--accent)]" size={22} />

          <div className="flex-1">
            <p className="text-[13px] font-bold">{txt(lang, "Qayerga?", "Куда?", "Where?")}</p>

            <ThemedSelect
              aria-label={txt(lang, "Qayerga?", "Куда?", "Where?")}
              value={destination}
              placeholder={txt(lang, "Yo‘nalishni tanlang", "Выберите направление", "Choose a destination")}
              onValueChange={(nextDestination) => onChange({ ...value, destination: nextDestination })}
              className="w-full bg-transparent text-[13px] text-[var(--muted)] outline-none"
            >
              {destinationOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </ThemedSelect>
          </div>
        </div>

        <div className="editorial-search-field">
          <CalendarDays className="text-[var(--accent)]" size={22} />

          <div>
            <p className="text-[13px] font-bold">{txt(lang, "Qachon?", "Когда?", "When?")}</p>

            <input
              type="date"
              aria-label={txt(lang, "Qachon?", "Когда?", "When?")}
              value={date}
              onChange={(event) => onChange({ ...value, date: event.target.value })}
              className="w-[150px] bg-transparent text-[13px] text-[var(--muted)] outline-none"
            />
          </div>
        </div>

        <div className="editorial-search-field">
          <Users className="text-[var(--accent)]" size={21} />

          <div className="flex-1">
            <p className="text-[13px] font-bold">{txt(lang, "Necha kishi?", "Сколько человек?", "How many?")}</p>

            <ThemedSelect
              aria-label={txt(lang, "Necha kishi?", "Сколько человек?", "How many?")}
              value={people}
              onValueChange={(nextPeople) => onChange({ ...value, people: nextPeople })}
              className="w-full bg-transparent text-[13px] text-[var(--muted)] outline-none"
            >
              <option value="1">{peopleCount(lang, 1)}</option>
              <option value="2">{peopleCount(lang, 2)}</option>
              <option value="3">{peopleCount(lang, 3)}</option>
              <option value="4">{peopleCount(lang, 4)}</option>
              <option value="5">{peopleCount(lang, 5)}</option>
            </ThemedSelect>
          </div>
        </div>

        <button
          type="submit"
          className="editorial-button editorial-search-submit"
        >
          <Search size={19} />
          {txt(lang, "Qidirish", "Искать", "Search")}
        </button>
      </form>
  );

  if (mobile) return <section className="mobile-search" aria-label={searchLabel}>
    <button type="button" className="mobile-search-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Search size={21} /><span>{txt(lang, "Qayerga sayohat qilamiz?", "Куда отправимся?", "Where to next?")}</span><CalendarDays size={19} />
    </button>
    {open && <MobileSheet title={searchLabel} onClose={() => setOpen(false)}>{fields}</MobileSheet>}
  </section>;

  return <section aria-label={searchLabel} className="editorial-search">{fields}</section>;
}
