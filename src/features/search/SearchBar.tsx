"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/context/LanguageContext";
import { phrase } from "@/i18n/content";
import { peopleCount, txt } from "@/i18n/text";
import {
  MapPin,
  CalendarDays,
  Users,
  Search,
} from "lucide-react";

export default function SearchBar() {
  const router = useRouter();
  const lang = useLang();

  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState("2");

  function handleSearch() {
    const params = new URLSearchParams();

    if (destination) {
      params.set("q", destination);
    }

    if (date) {
      params.set("date", date);
    }

    params.set("people", people);

    router.push(`/home?${params.toString()}#destinations`);
  }

  return (
    <section aria-label={txt(lang, "Tur qidirish", "Поиск тура", "Search tours")} className="editorial-search">
      <div className="editorial-search-row">
        <div className="editorial-search-field">
          <MapPin className="text-[var(--accent)]" size={22} />

          <div className="flex-1">
            <p className="text-[13px] font-bold">{txt(lang, "Qayerga?", "Куда?", "Where?")}</p>

            <select
              aria-label={txt(lang, "Qayerga?", "Куда?", "Where?")}
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-transparent text-[13px] text-[var(--muted)] outline-none"
            >
              <option value="">{txt(lang, "Yo‘nalishni tanlang", "Выберите направление", "Choose a destination")}</option>
              <option value="Dubai">Dubai</option>
              <option value="Istanbul">Istanbul</option>
              <option value="Bali">Bali</option>
              <option value="Santorini">Santorini</option>
              <option value="Bangkok">Bangkok</option>
              <option value="Maldiv">{phrase(lang, "Maldiv orollari")}</option>
              <option value="Parij">{phrase(lang, "Parij")}</option>
              <option value="Tokio">{phrase(lang, "Tokio")}</option>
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
              onChange={(e) => setDate(e.target.value)}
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
              onChange={(e) => setPeople(e.target.value)}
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
          type="button"
          onClick={handleSearch}
          className="editorial-button editorial-search-submit"
        >
          <Search size={19} />
          {txt(lang, "Qidirish", "Искать", "Search")}
        </button>
      </div>
    </section>
  );
}
