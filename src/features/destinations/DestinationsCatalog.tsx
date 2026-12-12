"use client";

import { useState, type FormEvent, type CSSProperties } from "react";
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

import MobileSheet from "@/features/layout/MobileSheet";
import ThemedSelect from "@/features/layout/ThemedSelect";
import { useCompactLayout } from "@/features/layout/useCompactLayout";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import CatalogTourCard from "./CatalogTourCard";
import Image from "@/features/catalog/SafeImage";
import { homeImages } from "@/data/home-images";
import { useLang } from "@/context/LanguageContext";
import { phrase, tourSearchText } from "@/i18n/content";
import { txt } from "@/i18n/text";
import type { PageCopy } from "@/services/api/pageCopy";

type Props = {
  initialQuery: string;
  initialCategory: string;
  copy: PageCopy;
};

type SortOrder = "default" | "price-asc" | "price-desc" | "name";
type Filters = { countries: string[]; categories: string[]; price: number | null };





export default function DestinationsCatalog({ initialQuery, initialCategory, copy }: Props) {
  const { tours, loading, error: catalogError } = useTours();
  const initialSelectedCategory = initialCategory === "Dam olish turlari"
    ? "Dam olish"
    : initialCategory;

  const [draftQuery, setDraftQuery] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialSelectedCategory ? [initialSelectedCategory] : [],
  );
  const [priceLimit, setMaxPrice] = useState<number | null>(null);
  const countries = [...new Set(tours.map((tour) => tour.country))];
  const categories = [...new Set(tours.map((tour) => tour.category).filter(Boolean))];
  const priceCeiling = tours.reduce((highest, tour) => Math.max(highest, tour.price), 0);
  const maxPrice = priceLimit ?? priceCeiling;
  const priceChoices = priceCeiling > 0
    ? [...new Set([1, .75, .5, .25].map((ratio) => Math.round(priceCeiling * ratio)))]
    : [];
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [filterDraft, setFilterDraft] = useState<Filters | null>(null);
  const compact = useCompactLayout();
  const lang = useLang();

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(draftQuery.trim());
    setPage(1);
  }

  const editingFilters = compact ? filterDraft : null;
  const filterCountries = editingFilters?.countries ?? selectedCountries;
  const filterCategories = editingFilters?.categories ?? selectedCategories;
  const filterPrice = editingFilters ? editingFilters.price ?? priceCeiling : maxPrice;

  function toggleFilter(field: "countries" | "categories", value: string) {
    const current = field === "countries" ? filterCountries : filterCategories;
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    if (editingFilters) {
      setFilterDraft({ ...editingFilters, [field]: next });
      return;
    }
    if (field === "countries") setSelectedCountries(next);
    else setSelectedCategories(next);
    setPage(1);
  }

  function applyFilters() {
    if (!editingFilters) return;
    setSelectedCountries(editingFilters.countries);
    setSelectedCategories(editingFilters.categories);
    setMaxPrice(editingFilters.price);
    setFilterDraft(null);
    setPage(1);
  }

  function resetFilters() {
    setDraftQuery("");
    setQuery("");
    setSelectedCountries([]);
    setSelectedCategories([]);
    setMaxPrice(null);
    setSortOrder("default");
    setPage(1);
  }

  const normalizedQuery = query.toLocaleLowerCase("uz");
  const filteredTours = tours.filter((tour) => {
    const matchesQuery = !normalizedQuery || tourSearchText(tour).toLocaleLowerCase().includes(normalizedQuery);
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

  const filterLabel = txt(lang, "Filtrlar", "Фильтры", "Filters");
  const activeFilterCount = selectedCountries.length + selectedCategories.length + Number(priceLimit !== null);
  const filterFields = <>
    <fieldset className="catalog-filter-group">
      <legend className="sr-only">{txt(lang, "Mamlakatlar", "Страны", "Countries")}</legend>
      <h3 className="mb-2 text-base font-semibold">{txt(lang, "Mamlakatlar", "Страны", "Countries")}</h3>
      <div className="catalog-check-options">
        {countries.map((country) => (
          <label key={country} className="catalog-check">
            <input
              type="checkbox"
              checked={filterCountries.includes(country)}
              onChange={() => toggleFilter("countries", country)}
              className="catalog-checkbox"
            />
            <span className="catalog-country-name">{phrase(lang, country)} ({tours.filter((tour) => tour.country === country).length})</span>
          </label>
        ))}
      </div>
    </fieldset>

    <fieldset className="catalog-filter-group">
      <legend className="sr-only">{txt(lang, "Tur turi", "Тип тура", "Tour type")}</legend>
      <h3 className="mb-2 text-base font-semibold">{txt(lang, "Tur turi", "Тип тура", "Tour type")}</h3>
      <div className="catalog-check-options">
        {categories.map((category) => (
          <label key={category} className="catalog-check">
            <input
              type="checkbox"
              checked={filterCategories.includes(category)}
              onChange={() => toggleFilter("categories", category)}
              className="catalog-checkbox"
            />
            {phrase(lang, category)} ({tours.filter((tour) => tour.category === category).length})
          </label>
        ))}
      </div>
    </fieldset>

    <div className="catalog-price-filter">
      <label htmlFor="sidebar-price" className="text-base font-semibold">{txt(lang, "Eng yuqori narx", "Максимальная цена", "Highest price")}</label>
      <input
        id="sidebar-price"
        type="range"
        min="0"
        max={priceCeiling}
        disabled={!tours.length}
        step="1"
        value={filterPrice}
        style={{ "--price-progress": `${(filterPrice / priceCeiling) * 100}%` } as CSSProperties}
        onChange={(event) => {
            const price = Number(event.target.value);
            if (editingFilters) setFilterDraft({ ...editingFilters, price });
            else { setMaxPrice(price); setPage(1); }
          }}
        className="catalog-range"
      />
      <p className="text-center text-sm text-[var(--secondary)]">{tours.length ? `$0 – $${filterPrice.toLocaleString("en-US")}` : loading ? txt(lang, "Yo‘nalishlar yuklanmoqda…", "Загружаем направления…", "Loading destinations…") : txt(lang, "Narx ma’lumoti yo‘q", "Нет данных о ценах", "No price data")}</p>
    </div>
  </>;

  return (
    <main>
      <section className="catalog-hero">
        <Image src={homeImages.hero} alt="" fill loading="lazy" sizes="100vw" className="catalog-hero-photo" />
        <div className="catalog-hero-shade" aria-hidden="true" />
        <div className="catalog-hero-content">
          <div>
            <p className="catalog-eyebrow">— LUXURY TRIP</p>
            <h1>{copy.hero || txt(lang, "Yo‘nalishlar", "Направления", "Destinations")}</h1>
            <p className="catalog-hero-description">{copy.description || txt(lang, "Dunyoning eng go‘zal maskanlariga sayohat qiling", "Путешествуйте в самые красивые места мира", "Travel to the world’s most beautiful places")}</p>
          </div>
          <div className="catalog-hero-count">
            <MapPin size={26} />
            <div>
              <p>{loading ? txt(lang, "Yo‘nalishlar yuklanmoqda…", "Загружаем направления…", "Loading destinations…") : catalogError ? txt(lang, "Yo‘nalishlar mavjud emas", "Направления недоступны", "Destinations unavailable") : txt(lang, `${tours.length} ta yo‘nalish`, `Направлений: ${tours.length}`, `${tours.length} destinations`)}</p>
              <span>{txt(lang, "Sayohatingizni shu yerdan boshlang", "Начните путешествие отсюда", "Start your journey here")}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="catalog-container">
        <form onSubmit={submitSearch} className="catalog-search">
          <div className="catalog-search-field catalog-search-query">
            <Search size={22} className="shrink-0 text-[var(--accent)]" />
            <div className="min-w-0 flex-1">
              <label htmlFor="catalog-search" className="block text-sm font-semibold">{txt(lang, "Qidiruv", "Поиск", "Search")}</label>
              <input
                id="catalog-search"
                value={draftQuery}
                onChange={(event) => setDraftQuery(event.target.value)}
                placeholder={txt(lang, "Shahar yoki mamlakat", "Город или страна", "City or country")}
                className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
              />
            </div>
          </div>
          <label className="catalog-search-field">
            {txt(lang, "Manzil", "Место", "Place")}
            <ThemedSelect
              aria-label={txt(lang, "Manzil", "Направление", "Destination")}
              value={selectedCountries.length > 1 ? "__multiple" : selectedCountries[0] ?? ""}
              onValueChange={(country) => { setSelectedCountries(country ? [country] : []); setPage(1); }}
              className="mt-1 w-full bg-transparent text-sm font-normal text-[var(--secondary)] outline-none"
            >
              <option value="">{txt(lang, "Barchasi", "Все", "All")}</option>
              {selectedCountries.length > 1 && <option value="__multiple" disabled>{txt(lang, "Bir nechta tanlangan", "Выбрано несколько", "Multiple selected")}</option>}
              {countries.map((country) => <option key={country} value={country}>{phrase(lang, country)}</option>)}
            </ThemedSelect>
          </label>
          <label className="catalog-search-field">
            {txt(lang, "Tur turi", "Тип тура", "Tour type")}
            <ThemedSelect
              aria-label={txt(lang, "Tur turi", "Тип тура", "Tour type")}
              value={selectedCategories.length > 1 ? "__multiple" : selectedCategories[0] ?? ""}
              onValueChange={(category) => { setSelectedCategories(category ? [category] : []); setPage(1); }}
              className="mt-1 w-full bg-transparent text-sm font-normal text-[var(--secondary)] outline-none"
            >
              <option value="">{txt(lang, "Barchasi", "Все", "All")}</option>
              {selectedCategories.length > 1 && <option value="__multiple" disabled>{txt(lang, "Bir nechta tanlangan", "Выбрано несколько", "Multiple selected")}</option>}
              {selectedCategories.length === 1 && !categories.includes(selectedCategories[0]) && (
                <option value={selectedCategories[0]}>{phrase(lang, selectedCategories[0])} ({txt(lang, "mavjud emas", "недоступно", "unavailable")})</option>
              )}
              {categories.map((category) => <option key={category} value={category}>{phrase(lang, category)}</option>)}
            </ThemedSelect>
          </label>
          <label className="catalog-search-field">
            {txt(lang, "Narx oralig‘i", "Диапазон цен", "Price range")}
            <ThemedSelect
              aria-label={txt(lang, "Narx oralig‘i", "Диапазон цен", "Price range")}
              value={maxPrice}
              onValueChange={(price) => { setMaxPrice(Number(price)); setPage(1); }}
              placeholder={loading ? txt(lang, "Yuklanmoqda…", "Загрузка…", "Loading…") : txt(lang, "Mavjud emas", "Нет данных", "Unavailable")}
              disabled={!tours.length}
              className="mt-1 w-full bg-transparent text-sm font-normal text-[var(--secondary)] outline-none"
            >
              {!priceChoices.includes(maxPrice) && <option value={maxPrice}>$0 – ${maxPrice.toLocaleString("en-US")}</option>}
              {priceChoices.map((price) => <option key={price} value={price}>$0 – ${price.toLocaleString("en-US")}</option>)}
            </ThemedSelect>
          </label>
          <button type="submit" className="catalog-submit" aria-label={txt(lang, "Qidirish", "Искать", "Search")}>
            <Search size={19} /> <span>{txt(lang, "Qidirish", "Искать", "Search")}</span>
          </button>
        </form>
        <div className="catalog-layout">

          {!compact && <aside id="catalog-filter-panel" className="catalog-filters">
            <div className="catalog-filter-heading">
              <h2 className="flex items-center gap-2 text-[19px] font-semibold">
                <SlidersHorizontal size={18} className="text-[var(--accent)]" /> {txt(lang, "Filtrlar", "Фильтры", "Filters")}
              </h2>
              <button type="button" onClick={resetFilters} className="catalog-reset">
                <RotateCcw size={13} /> {txt(lang, "Tozalash", "Сбросить", "Reset")}
              </button>
            </div>
            {filterFields}
          </aside>}
          {editingFilters && <MobileSheet title={filterLabel} onClose={() => setFilterDraft(null)}
            footer={<>
              <button type="button" className="mobile-secondary-action" onClick={() => setFilterDraft({ countries: [], categories: [], price: null })}>{txt(lang, "Tozalash", "Сбросить", "Reset")}</button>
              <button type="button" className="gold-button mobile-primary-action" onClick={applyFilters}>{txt(lang, "Qo‘llash", "Применить", "Apply")}</button>
            </>}>
            {filterFields}
          </MobileSheet>}

          <div className="catalog-results">

            <div className="catalog-results-heading">
              <h2 className="catalog-results-count text-[21px] font-semibold">{loading ? txt(lang, "Yo‘nalishlar yuklanmoqda…", "Загружаем направления…", "Loading destinations…") : catalogError ? txt(lang, "Yo‘nalishlar mavjud emas", "Направления недоступны", "Destinations unavailable") : txt(lang, `${sortedTours.length} ta yo‘nalish topildi`, `Найдено направлений: ${sortedTours.length}`, `${sortedTours.length} destinations found`)}</h2>
              <div className="catalog-results-controls">
                <button type="button" className="catalog-filter-toggle" aria-haspopup="dialog"
                  onClick={() => setFilterDraft({ countries: selectedCountries, categories: selectedCategories, price: priceLimit })}>
                  <SlidersHorizontal size={19} /> {filterLabel}{activeFilterCount > 0 && <span className="catalog-filter-count">{activeFilterCount}</span>}
                </button>
                <label className="catalog-sort">
                  {txt(lang, "Saralash:", "Сортировка:", "Sort:")}
                  <ThemedSelect
                    value={sortOrder}
                    onValueChange={(order) => { setSortOrder(order as SortOrder); setPage(1); }}
                    className="catalog-select"
                  >
                    <option value="default">{txt(lang, "Odatiy tartib", "Обычный порядок", "Default order")}</option>
                    <option value="price-asc">{txt(lang, "Narx: arzonidan", "Цена: по возрастанию", "Price: low to high")}</option>
                    <option value="price-desc">{txt(lang, "Narx: qimmatidan", "Цена: по убыванию", "Price: high to low")}</option>
                    <option value="name">{txt(lang, "Nom: alifbo bo‘yicha", "Название: по алфавиту", "Name: A to Z")}</option>
                  </ThemedSelect>
                </label>
                <div className="catalog-view-switch" aria-label={txt(lang, "Ko‘rinish turi", "Вид отображения", "Display mode")}>
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-pressed={view === "grid"}
                    className="catalog-view-button"
                  ><LayoutGrid size={16} /> {txt(lang, "Karta ko‘rinishi", "Карточки", "Grid view")}</button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-pressed={view === "list"}
                    className="catalog-view-button"
                  ><List size={16} /> {txt(lang, "Ro‘yxat ko‘rinishi", "Список", "List view")}</button>
                </div>
              </div>
            </div>

            <CatalogStatus count={pageSize} />
            {!loading && !catalogError && (visibleTours.length > 0 ? (
              <div className={`catalog-tours catalog-tours-${view}`}>
                {visibleTours.map((tour) => (
                  <CatalogTourCard key={tour.id} tour={tour} view={view} />
                ))}
              </div>
            ) : (
              <div className="catalog-empty">
                <Search size={28} className="mb-3 text-[var(--accent)]" />
                <p className="text-lg font-semibold">{txt(lang, "Hech qanday sayohat topilmadi.", "Путешествия не найдены.", "No trips found.")}</p>
                <p className="mt-1 text-base text-[var(--muted)]">{txt(lang, "Boshqa qidiruv yoki filtrni sinab ko‘ring.", "Попробуйте другой поиск или фильтр.", "Try another search or filter.")}</p>
                <button type="button" onClick={resetFilters} className="catalog-reset catalog-empty-reset">
                  {txt(lang, "Filtrlarni tozalash", "Сбросить фильтры", "Clear filters")}
                </button>
              </div>
            ))}

            <div className="catalog-pagination">
              <button type="button" aria-label={txt(lang, "Oldingi sahifa", "Предыдущая страница", "Previous page")} disabled={page === 1} onClick={() => setPage(page - 1)} className="catalog-page-button">
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button key={pageNumber} type="button" onClick={() => setPage(pageNumber)} aria-current={page === pageNumber ? "page" : undefined} className="catalog-page-button">
                  {pageNumber}
                </button>
              ))}
              <button type="button" aria-label={txt(lang, "Keyingi sahifa", "Следующая страница", "Next page")} disabled={page === pageCount} onClick={() => setPage(page + 1)} className="catalog-page-button">
                <ChevronRight size={18} />
              </button>
              <label className="catalog-page-size">
                {txt(lang, "Sahifada:", "На странице:", "Per page:")}
                <ThemedSelect value={pageSize} onValueChange={(size) => { setPageSize(Number(size)); setPage(1); }} className="catalog-select" aria-label={txt(lang, "Sahifadagi yo‘nalishlar", "Направлений на странице", "Destinations per page")}>
                  <option value={8}>{txt(lang, "8 ta", "8", "8")}</option>
                  <option value={4}>{txt(lang, "4 ta", "4", "4")}</option>
                </ThemedSelect>
              </label>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
