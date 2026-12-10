"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { localizeTour, phrase } from "@/i18n/content";
import MobileSheet from "@/features/layout/MobileSheet";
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
  const fields = (
      <form className="editorial-search-row" onSubmit={(event) => { event.preventDefault(); handleSearch(); }}>
        <div className="editorial-search-field">
          <MapPin className="text-[var(--accent)]" size={22} />

          <div className="flex-1">
            <p className="text-[13px] font-bold">{txt(lang, "Qayerga?", "Куда?", "Where?")}</p>

            <select
              aria-label={txt(lang, "Qayerga?", "Куда?", "Where?")}
              value={destination}
              onChange={(event) => onChange({ ...value, destination: event.target.value })}
              className="w-full bg-transparent text-[13px] text-[var(--muted)] outline-none"
            >
              <option value="">{txt(lang, "Yo‘nalishni tanlang", "Выберите направление", "Choose a destination")}</option>
              {mobile ? tours.map((tour) => <option key={tour.slug} value={tour.name}>{localizeTour(tour, lang).name}</option>) : <>
              <option value="Dubai">Dubai</option>
              <option value="Istanbul">Istanbul</option>
              <option value="Bali">Bali</option>
              <option value="Santorini">Santorini</option>
              <option value="Bangkok">Bangkok</option>
              <option value="Maldiv">{phrase(lang, "Maldiv orollari")}</option>
              <option value="Parij">{phrase(lang, "Parij")}</option>
              <option value="Tokio">{phrase(lang, "Tokio")}</option>
              </>}
            </select>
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

            <select
              aria-label={txt(lang, "Necha kishi?", "Сколько человек?", "How many?")}
              value={people}
              onChange={(event) => onChange({ ...value, people: event.target.value })}
              className="w-full bg-transparent text-[13px] text-[var(--muted)] outline-none"
            >
              <option value="1">{peopleCount(lang, 1)}</option>
              <option value="2">{peopleCount(lang, 2)}</option>
              <option value="3">{peopleCount(lang, 3)}</option>
              <option value="4">{peopleCount(lang, 4)}</option>
              <option value="5">{peopleCount(lang, 5)}</option>
            </select>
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
