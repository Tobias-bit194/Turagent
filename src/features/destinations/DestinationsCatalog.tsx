"use client";

import { useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { tours } from "@/data/tours";
import TourCard from "./TourCard";

type Props = {
  initialQuery: string;
  initialCategory: string;
};

type SortOrder = "default" | "price-asc" | "price-desc" | "name";

const countries = [...new Set(tours.map((tour) => tour.country))];
const categories = [...new Set(tours.map((tour) => tour.category))];
const priceChoices = [2000, 1500, 1000, 750];

export default function DestinationsCatalog({ initialQuery, initialCategory }: Props) {
  const initialSelectedCategory = initialCategory === "Dam olish turlari"
    ? "Dam olish"
    : initialCategory;

  const [draftQuery, setDraftQuery] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialSelectedCategory ? [initialSelectedCategory] : [],
  );
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(draftQuery.trim());
    setPage(1);
  }

  function toggleCountry(country: string) {
    setSelectedCountries((current) => current.includes(country)
      ? current.filter((item) => item !== country)
      : [...current, country]);
    setPage(1);
  }

  function toggleCategory(category: string) {
    setSelectedCategories((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category]);
    setPage(1);
  }

  function resetFilters() {
    setDraftQuery("");
    setQuery("");
    setSelectedCountries([]);
    setSelectedCategories([]);
    setMaxPrice(2000);
    setSortOrder("default");
    setPage(1);
  }

  const normalizedQuery = query.toLocaleLowerCase("uz");
  const filteredTours = tours.filter((tour) => {
    const matchesQuery = `${tour.name} ${tour.country}`
      .toLocaleLowerCase("uz")
      .includes(normalizedQuery);
    const matchesCountry = selectedCountries.length === 0 || selectedCountries.includes(tour.country);
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(tour.category);
    return matchesQuery && matchesCountry && matchesCategory && tour.price <= maxPrice;
  });

  const sortedTours = [...filteredTours].sort((first, second) => {
    if (sortOrder === "price-asc") return first.price - second.price;
    if (sortOrder === "price-desc") return second.price - first.price;
    if (sortOrder === "name") return first.name.localeCompare(second.name, "uz");
    return 0;
  });
  const pageCount = Math.max(1, Math.ceil(sortedTours.length / pageSize));
  const visibleTours = sortedTours.slice((page - 1) * pageSize, page * pageSize);

  return (
    <main>
      <section className="relative h-[215px] overflow-hidden text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${tours[3].image}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--background)] to-transparent" />
        <div className="relative mx-auto w-[calc(100%-100px)] pt-7">
          <p className="text-[10px] tracking-[6px] text-[#f5c65b]">— LUXURY TRAVEL</p>
          <h1 className="mt-1 font-serif text-[62px] leading-none">
            <span className="text-[#f5c65b]">Yo‘</span>nalishlar
          </h1>
          <p className="mt-2 text-[19px] text-[#e4e8f0]">
            Dunyoning eng go‘zal maskanlariga sayohat qiling
          </p>
        </div>
        <div className="absolute bottom-8 right-[50px] flex items-center gap-3 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-5 py-3 text-[var(--foreground)] shadow-xl">
          <MapPin className="text-[var(--accent)]" size={28} />
          <div>
            <p className="text-sm font-semibold">{tours.length} ta yo‘nalish</p>
            <p className="text-xs text-[var(--secondary)]">Sayohatingizni shu yerdan boshlang</p>
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-8 flex w-[calc(100%-100px)] items-start gap-3 pb-10">
        <aside className="w-[272px] shrink-0 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-4 py-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--line-gold)] pb-3">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold">
              <SlidersHorizontal size={18} className="text-[var(--accent)]" /> Filtrlar
            </h2>
            <button type="button" onClick={resetFilters} className="flex items-center gap-1 text-xs text-[var(--accent)] hover:underline">
              <RotateCcw size={13} /> Tozalash
            </button>
          </div>

          <fieldset className="border-b border-[var(--line-soft)] py-3">
            <legend className="sr-only">Mamlakatlar</legend>
            <h3 className="mb-2 text-sm font-semibold">Mamlakatlar</h3>
            <div className="space-y-2">
              {countries.map((country) => (
                <label key={country} className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--secondary)]">
                  <input
                    type="checkbox"
                    checked={selectedCountries.includes(country)}
                    onChange={() => toggleCountry(country)}
                    className="h-4 w-4 accent-[#f5c65b]"
                  />
                  <span className="truncate">{country} ({tours.filter((tour) => tour.country === country).length})</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="border-b border-[var(--line-soft)] py-3">
            <legend className="sr-only">Tur turi</legend>
            <h3 className="mb-2 text-sm font-semibold">Tur turi</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <label key={category} className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--secondary)]">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="h-4 w-4 accent-[#f5c65b]"
                  />
                  {category} ({tours.filter((tour) => tour.category === category).length})
                </label>
              ))}
            </div>
          </fieldset>

          <div className="pt-3">
            <label htmlFor="sidebar-price" className="text-sm font-semibold">Eng yuqori narx</label>
            <input
              id="sidebar-price"
              type="range"
              min="500"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={(event) => { setMaxPrice(Number(event.target.value)); setPage(1); }}
              className="mt-3 w-full accent-[#f5c65b]"
            />
            <p className="text-center text-xs text-[var(--secondary)]">$0 – ${maxPrice.toLocaleString("en-US")}</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <form onSubmit={submitSearch} className="grid h-[84px] grid-cols-[minmax(150px,1.2fr)_repeat(3,minmax(115px,1fr))_130px] gap-3 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-3 shadow-xl">
            <div className="flex min-w-0 items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--input)] px-3">
              <Search size={22} className="shrink-0 text-[var(--accent)]" />
              <div className="min-w-0 flex-1">
                <label htmlFor="catalog-search" className="block text-xs font-semibold">Qidiruv</label>
                <input
                  id="catalog-search"
                  value={draftQuery}
                  onChange={(event) => setDraftQuery(event.target.value)}
                  placeholder="Shahar yoki mamlakat"
                  className="w-full bg-transparent text-xs text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
                />
              </div>
            </div>
            <label className="flex min-w-0 flex-col justify-center rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-xs font-semibold">
              Manzil
              <select
                aria-label="Manzil"
                value={selectedCountries.length > 1 ? "__multiple" : selectedCountries[0] ?? ""}
                onChange={(event) => { setSelectedCountries(event.target.value ? [event.target.value] : []); setPage(1); }}
                className="mt-1 w-full bg-transparent text-xs font-normal text-[var(--secondary)] outline-none"
              >
                <option value="">Barchasi</option>
                {selectedCountries.length > 1 && <option value="__multiple" disabled>Bir nechta tanlangan</option>}
                {countries.map((country) => <option key={country} value={country}>{country}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col justify-center rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-xs font-semibold">
              Tur turi
              <select
                aria-label="Tur turi"
                value={selectedCategories.length > 1 ? "__multiple" : selectedCategories[0] ?? ""}
                onChange={(event) => { setSelectedCategories(event.target.value ? [event.target.value] : []); setPage(1); }}
                className="mt-1 w-full bg-transparent text-xs font-normal text-[var(--secondary)] outline-none"
              >
                <option value="">Barchasi</option>
                {selectedCategories.length > 1 && <option value="__multiple" disabled>Bir nechta tanlangan</option>}
                {selectedCategories.length === 1 && !categories.includes(selectedCategories[0]) && (
                  <option value={selectedCategories[0]}>{selectedCategories[0]} (mavjud emas)</option>
                )}
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col justify-center rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-xs font-semibold">
              Narx oralig‘i
              <select
                aria-label="Narx oralig‘i"
                value={maxPrice}
                onChange={(event) => { setMaxPrice(Number(event.target.value)); setPage(1); }}
                className="mt-1 w-full bg-transparent text-xs font-normal text-[var(--secondary)] outline-none"
              >
                {!priceChoices.includes(maxPrice) && <option value={maxPrice}>$0 – ${maxPrice.toLocaleString("en-US")}</option>}
                {priceChoices.map((price) => <option key={price} value={price}>$0 – ${price.toLocaleString("en-US")}</option>)}
              </select>
            </label>
            <button type="submit" className="gold-button flex items-center justify-center gap-2 rounded-lg text-sm font-semibold text-black">
              <Search size={19} /> Qidirish
            </button>
          </form>

          <div className="mb-3 mt-5 flex items-center justify-between gap-4">
            <h2 className="text-[19px] font-semibold">{sortedTours.length} ta yo‘nalish topildi</h2>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-[var(--secondary)]">
                Saralash:
                <select
                  value={sortOrder}
                  onChange={(event) => { setSortOrder(event.target.value as SortOrder); setPage(1); }}
                  className="h-9 rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-2 text-xs text-[var(--foreground)]"
                >
                  <option value="default">Odatiy tartib</option>
                  <option value="price-asc">Narx: arzonidan</option>
                  <option value="price-desc">Narx: qimmatidan</option>
                  <option value="name">Nom: alifbo bo‘yicha</option>
                </select>
              </label>
              <div className="flex gap-2" aria-label="Ko‘rinish turi">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-pressed={view === "grid"}
                  className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-xs ${view === "grid" ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)]"}`}
                ><LayoutGrid size={16} /> Karta ko‘rinishi</button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-pressed={view === "list"}
                  className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-xs ${view === "list" ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)]"}`}
                ><List size={16} /> Ro‘yxat ko‘rinishi</button>
              </div>
            </div>
          </div>

          {visibleTours.length > 0 ? (
            <div className={view === "grid" ? "grid grid-cols-4 gap-3" : "grid grid-cols-1 gap-3"}>
              {visibleTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} showBadge variant={view === "grid" ? "catalog" : "list"} />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
              <Search size={28} className="mb-3 text-[var(--accent)]" />
              <p className="text-lg font-semibold">Hech qanday sayohat topilmadi.</p>
              <p className="mt-1 text-sm text-[var(--muted)]">Boshqa qidiruv yoki filtrni sinab ko‘ring.</p>
              <button type="button" onClick={resetFilters} className="mt-4 rounded-lg border border-[var(--accent)] px-4 py-2 text-sm text-[var(--accent)] hover:bg-[var(--hover)]">
                Filtrlarni tozalash
              </button>
            </div>
          )}

          <div className="mt-5 flex items-center justify-center gap-2">
            <button type="button" aria-label="Oldingi sahifa" disabled={page === 1} onClick={() => setPage(page - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] disabled:opacity-40">
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
              <button key={pageNumber} type="button" onClick={() => setPage(pageNumber)} aria-current={page === pageNumber ? "page" : undefined} className={`h-9 w-9 rounded-lg text-sm ${page === pageNumber ? "gold-button font-semibold text-black" : "border border-[var(--line)]"}`}>
                {pageNumber}
              </button>
            ))}
            <button type="button" aria-label="Keyingi sahifa" disabled={page === pageCount} onClick={() => setPage(page + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] disabled:opacity-40">
              <ChevronRight size={18} />
            </button>
            <label className="ml-auto flex items-center gap-2 text-xs text-[var(--secondary)]">
              Sahifada:
              <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="h-9 rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-2 text-xs text-[var(--foreground)]">
                <option value={8}>8 ta</option>
                <option value={4}>4 ta</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </main>
  );
}
