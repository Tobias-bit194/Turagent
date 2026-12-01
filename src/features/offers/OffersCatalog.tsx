"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, CalendarDays, ChevronLeft, ChevronRight,
  Compass, Crown, Gift, Plane, Search, Tag,
} from "lucide-react";

import { tours } from "@/data/tours";
import type { Tour } from "@/types/tour";
import FavoriteButton from "@/features/favorites/FavoriteButton";
import { useLang } from "@/context/LanguageContext";
import { localizeTour, phrase } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Filter = "Barchasi" | "Top tanlov" | "Mashhur" | "Yangi yo‘nalish" | "Ajoyib manzil" | "Dam olish" | "Shahar sayohati" | "Madaniy sayohat";
type SortOrder = "featured" | "price-asc" | "price-desc" | "name";

const filters: Filter[] = [
  "Barchasi", "Top tanlov", "Mashhur", "Yangi yo‘nalish",
  "Ajoyib manzil", "Dam olish", "Shahar sayohati", "Madaniy sayohat",
];

// The opening layout follows the reference. Every entry points to an existing tour.
const featuredSlugs = [
  "maldives-detail-page", "dubai-detail-page", "santorini-detail-page",
  "tokyo-detail-page", "paris-detail-page", "tayland-detail-page",
  "istanbul-detail-page", "bali-detail-page",
];

function formatPrice(price: number) {
  return `$${price.toLocaleString("en-US")}`;
}

function matchesFilter(tour: Tour, filter: Filter) {
  return filter === "Barchasi" || tour.badge === filter || tour.category === filter;
}

export default function OffersCatalog() {
  const [filter, setFilter] = useState<Filter>("Barchasi");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [cardPage, setCardPage] = useState(0);
  const lang = useLang();

  const orderedTours = featuredSlugs
    .map((slug) => tours.find((tour) => tour.slug === slug))
    .filter((tour): tour is Tour => Boolean(tour));
  const filteredTours = orderedTours.filter((tour) => matchesFilter(tour, filter));
  const visibleTours = [...filteredTours].sort((first, second) => {
    if (sortOrder === "price-asc") return first.price - second.price;
    if (sortOrder === "price-desc") return second.price - first.price;
    if (sortOrder === "name") return first.name.localeCompare(second.name, "uz");
    return 0;
  });
  const [primary, ...secondary] = visibleTours;
  const sideTours = secondary.slice(0, 2);
  const remainingTours = secondary.slice(2);
  const cardCount = 4;
  const maxCardPage = Math.max(0, remainingTours.length - cardCount);
  const displayedCards = remainingTours.slice(Math.min(cardPage, maxCardPage), Math.min(cardPage, maxCardPage) + cardCount);

  function selectFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    setCardPage(0);
  }

  function resetFilters() {
    setFilter("Barchasi");
    setSortOrder("featured");
    setCardPage(0);
  }

  return (
    <main className="pb-10">
      <section className="relative h-[202px] overflow-hidden text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${tours[5].image}')` }} />
        <div className="offers-hero-shade absolute inset-0" />
        <div className="offers-hero-edge absolute inset-x-0 bottom-0 h-14" />
        <div className="offers-hero-copy relative mx-auto w-[calc(100%-124px)] pt-7">
          <p className="text-[12px] tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#1F7071]">{txt(lang, "Maxsus", "Спец", "Special")}</span> {txt(lang, "takliflar", "предложения", "offers")}</h1>
          <p className="mt-1 text-[21px] text-[#FFFFFF]">{txt(lang, "Sayohatingiz uchun tanlangan yo‘nalishlar", "Направления, выбранные для вашей поездки", "Destinations chosen for your trip")}</p>
        </div>
        <div className="offers-theme-panel absolute right-[62px] top-3 grid w-[265px] gap-3 rounded-xl border border-[var(--line-gold)] px-5 py-4 text-[14px] shadow-xl">
          <div className="flex items-center gap-3"><Gift size={24} className="shrink-0 text-[var(--accent)]" /><span>{txt(lang, "Tanlangan yo‘nalishlar", "Выбранные направления", "Selected destinations")}</span></div>
          <div className="flex items-center gap-3"><Tag size={24} className="shrink-0 text-[var(--accent)]" /><span>{txt(lang, "Ochiq ko‘rsatilgan narxlar", "Открыто указанные цены", "Prices shown openly")}</span></div>
          <div className="flex items-center gap-3"><Crown size={24} className="shrink-0 text-[var(--accent)]" /><span>{txt(lang, "Turli sayohat turlari", "Разные типы поездок", "Different trip types")}</span></div>
        </div>
      </section>

      <div className="mx-auto w-[calc(100%-124px)]">
        <Link href="/trip-builder" className="mt-4 flex items-center justify-between gap-6 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-5 py-4">
          <div>
            <p className="text-[18px] font-semibold">{txt(lang, "O‘z sayohatingizni yarating", "Создайте своё путешествие", "Create your own trip")}</p>
            <p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, "Parvoz, turar joy, transport va diqqatga sazovor joylarni o‘zingiz yig‘ib, taxminiy smetani ko‘ring.", "Соберите перелёт, жильё, транспорт и места и сразу увидьте ориентировочную смету.", "Assemble a flight, stay, transport, and places, then see an indicative estimate.")}</p>
          </div>
          <span className="gold-button shrink-0 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-[#FFFFFF]">{txt(lang, "Sayohat tuzish", "Собрать поездку", "Build a trip")}</span>
        </Link>
        <div className="my-3 flex items-center justify-between gap-4">
          <div className="flex min-w-0 gap-3" aria-label={txt(lang, "Taklif toifalari", "Категории предложений", "Offer categories")}>
            {filters.map((item) => (
              <button key={item} type="button" onClick={() => selectFilter(item)} aria-pressed={filter === item}
                className={`h-[39px] whitespace-nowrap rounded-lg border px-4 text-[14px] transition-colors ${filter === item ? "gold-button border-[#1F7071] font-semibold text-[#FFFFFF]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                {phrase(lang, item)}
              </button>
            ))}
          </div>
          <label className="shrink-0 text-[13px] text-[var(--secondary)]">
            <span className="sr-only">{txt(lang, "Saralash", "Сортировка", "Sort")}</span>
            <select value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as SortOrder); setCardPage(0); }}
              className="h-[39px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-3 text-[13px] text-[var(--foreground)]">
              <option value="featured">{txt(lang, "Tavsiya etilgan tartib", "Рекомендуемый порядок", "Featured order")}</option>
              <option value="price-asc">{txt(lang, "Narx: arzon → qimmat", "Цена: дешевле → дороже", "Price: low → high")}</option>
              <option value="price-desc">{txt(lang, "Narx: qimmat → arzon", "Цена: дороже → дешевле", "Price: high → low")}</option>
              <option value="name">{txt(lang, "Nom: alifbo bo‘yicha", "Название: по алфавиту", "Name: A to Z")}</option>
            </select>
          </label>
        </div>

        {primary ? (
          <>
            <div className={`grid gap-4 ${sideTours.length ? "grid-cols-[1.25fr_1fr]" : "grid-cols-1"}`}>
              <FeaturedOffer tour={primary} />
              {sideTours.length > 0 && <div className="grid h-[292px] gap-3" style={{ gridTemplateRows: `repeat(${sideTours.length}, minmax(0, 1fr))` }}>
                {sideTours.map((tour) => <WideOffer key={tour.id} tour={tour} />)}
              </div>}
            </div>

            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_328px] gap-4">
              <section className="min-w-0">
                <div className="mb-2 flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-[24px] font-semibold">{txt(lang, "Yana sayohat takliflari", "Ещё предложения поездок", "More travel offers")}</h2>
                    <p className="text-[14px] text-[var(--muted)]">{txt(lang, `${visibleTours.length} ta yo‘nalishdan o‘zingizga mosini tanlang`, `Выберите подходящее из ${visibleTours.length} направлений`, `Choose one of ${visibleTours.length} destinations`)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href="/destinations" className="flex h-9 items-center gap-2 rounded-lg border border-[var(--line-gold)] px-3 text-[13px] text-[var(--accent)] hover:bg-[var(--hover)]">{txt(lang, "Barchasini ko‘rish", "Смотреть все", "View all")} <ArrowRight size={14} /></Link>
                    <button type="button" aria-label={txt(lang, "Oldingi takliflar", "Предыдущие предложения", "Previous offers")} disabled={cardPage === 0} onClick={() => setCardPage(cardPage - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)] disabled:opacity-40"><ChevronLeft size={16} /></button>
                    <button type="button" aria-label={txt(lang, "Keyingi takliflar", "Следующие предложения", "Next offers")} disabled={cardPage >= maxCardPage} onClick={() => setCardPage(cardPage + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)] disabled:opacity-40"><ChevronRight size={16} /></button>
                  </div>
                </div>
                {displayedCards.length > 0 ? (
                  <div className="grid grid-cols-4 gap-3">
                    {displayedCards.map((tour) => <SmallOffer key={tour.id} tour={tour} />)}
                  </div>
                ) : (
                  <div className="flex h-[193px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-base text-[var(--muted)]">{txt(lang, "Bu toifada boshqa yo‘nalish yo‘q.", "В этой категории больше нет направлений.", "No more destinations in this category.")}</div>
                )}
              </section>
              <aside className="relative h-[252px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center text-[var(--foreground)]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900')" }}>
                <div className="offers-promo-shade absolute inset-0" />
                <div className="relative flex h-full flex-col items-start justify-center p-5">
                  <h2 className="text-[21px] font-semibold leading-6 text-[var(--accent)]">{txt(lang, "Orzularingizdagi sayohatni toping", "Найдите поездку мечты", "Find the trip you want")}</h2>
                  <p className="mt-4 max-w-[210px] text-[14px] leading-5 text-[var(--secondary)]">{txt(lang, "Barcha yo‘nalishlar va narxlarni bir joyda ko‘ring.", "Смотрите все направления и цены в одном месте.", "See every destination and price in one place.")}</p>
                  <Link href="/destinations" className="gold-button mt-4 flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-[#FFFFFF]">{txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")} <ArrowRight size={15} /></Link>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
            <Search size={30} className="mb-3 text-[var(--accent)]" />
            <p className="text-lg font-semibold">{txt(lang, "Bu toifada taklif topilmadi.", "В этой категории предложений нет.", "No offers in this category.")}</p>
            <p className="mt-1 text-base text-[var(--muted)]">{txt(lang, "Boshqa toifani tanlang yoki filtrlarni tozalang.", "Выберите другую категорию или сбросьте фильтры.", "Choose another category or clear the filters.")}</p>
            <button type="button" onClick={resetFilters} className="mt-4 rounded-lg border border-[var(--accent)] px-4 py-2 text-base text-[var(--accent)] hover:bg-[var(--hover)]">{txt(lang, "Filtrlarni tozalash", "Сбросить фильтры", "Clear filters")}</button>
          </div>
        )}
      </div>
    </main>
  );
}

function FeaturedOffer({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  return (
    <article className="group relative h-[292px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#1F7071]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121716]/90 via-[#121716]/45 to-[#121716]/10" />
      <FavoriteButton slug={tour.slug} name={tour.name} className="absolute right-4 top-4 z-10 h-9 w-9" />
      {tour.badge && <span className="absolute left-6 top-4 rounded-full bg-[#1F7071] px-4 py-1.5 text-[13px] font-semibold text-[#FFFFFF]">{tour.badge}</span>}
      <div className="relative flex h-full items-end justify-between gap-4 p-6">
        <div className="max-w-[60%]">
          <p className="text-[12px] tracking-[4px] text-[#1F7071]">{txt(lang, "— TANLANGAN SAYOHAT", "— ВЫБРАННАЯ ПОЕЗДКА", "— SELECTED TRIP")}</p>
          <h2 className="mt-2 font-serif text-[42px] leading-none">{tour.name}</h2>
          <p className="mt-2 line-clamp-2 text-[16px] leading-5">{tour.description}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-[13px]"><span className="flex items-center gap-1"><CalendarDays size={15} className="text-[#1F7071]" />{tour.duration}</span><span className="flex items-center gap-1"><Plane size={15} className="text-[#1F7071]" />{tour.country}</span></div>
        </div>
        <div className="offers-theme-panel rounded-xl border border-[var(--line-gold)] p-4 text-right shadow-xl">
          <p className="text-sm text-[var(--secondary)]">{txt(lang, "Narx", "Цена", "Price")}</p>
          <p className="text-[26px] font-semibold text-[var(--accent)]">{formatPrice(tour.price)}</p>
          <Link href={`/${tour.slug}`} className="gold-button mt-3 flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-[14px] font-semibold text-[#FFFFFF]">{txt(lang, "Batafsil ko‘rish", "Подробнее", "View details")} <ArrowRight size={15} /></Link>
        </div>
      </div>
    </article>
  );
}

function WideOffer({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  return (
    <article className="group relative overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#1F7071]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121716]/85 via-[#121716]/40 to-[#121716]/70" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={16} className="absolute right-3 top-2 z-10 h-8 w-8" />
      <div className="relative flex h-full items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          {tour.badge && <span className="absolute left-3 top-2 rounded-full bg-[#1F7071] px-3 py-1 text-[12px] font-semibold text-[#FFFFFF]">{tour.badge}</span>}
          <h3 className="text-[21px] font-semibold">{tour.name}</h3>
          <p className="truncate text-[13px] text-[#D4F3F3]">{tour.country}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] text-[#D4F3F3]"><CalendarDays size={13} className="text-[#1F7071]" /> {tour.duration} <span className="mx-1">·</span> {tour.category}</p>
        </div>
        <div className="flex shrink-0 items-end gap-3"><div className="text-right"><p className="text-[12px] text-[#D4F3F3]">{txt(lang, "Narx", "Цена", "Price")}</p><p className="text-[25px] font-semibold text-[#1F7071]">{formatPrice(tour.price)}</p></div><Link href={`/${tour.slug}`} aria-label={txt(lang, `${tour.name} taklifini ko‘rish`, `Открыть предложение ${tour.name}`, `View the ${tour.name} offer`)} className="gold-button mb-1 flex h-8 w-8 items-center justify-center rounded-full text-[#FFFFFF]"><ArrowRight size={17} /></Link></div>
      </div>
    </article>
  );
}

function SmallOffer({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  return (
    <article className="group relative h-[193px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#1F7071]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#121716] via-[#121716]/30 to-transparent" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={15} className="absolute right-2 top-2 z-10 h-7 w-7" />
      {tour.badge && <span className="absolute left-2 top-2 max-w-[90%] truncate rounded-full bg-[#1F7071] px-3 py-1 text-[12px] font-semibold text-[#FFFFFF]">{tour.badge}</span>}
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-1">
        <div className="min-w-0"><h3 className="truncate text-[15px] font-semibold">{tour.flag} {tour.name}</h3><p className="truncate text-[12px] text-[#D4F3F3]">{tour.country}</p><p className="mt-1 flex items-center gap-1 text-[12px] text-[#D4F3F3]"><Compass size={11} className="text-[#1F7071]" />{tour.duration}</p></div>
        <div className="shrink-0 text-right"><p className="text-[12px] text-[#D4F3F3]">{txt(lang, "Narx", "Цена", "Price")}</p><p className="text-[18px] font-semibold text-[#1F7071]">{formatPrice(tour.price)}</p><Link href={`/${tour.slug}`} aria-label={txt(lang, `${tour.name} taklifini ko‘rish`, `Открыть предложение ${tour.name}`, `View the ${tour.name} offer`)} className="gold-button ml-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-[#FFFFFF]"><ArrowRight size={14} /></Link></div>
      </div>
    </article>
  );
}
