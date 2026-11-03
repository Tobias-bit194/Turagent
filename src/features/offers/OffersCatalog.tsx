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
          <p className="text-[10px] tracking-[6px] text-[#f5c65b]">— LUXURY TRAVEL</p>
          <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#f5c65b]">Maxsus</span> takliflar</h1>
          <p className="mt-1 text-[19px] text-[#e5e8ed]">Sayohatingiz uchun tanlangan yo‘nalishlar</p>
        </div>
        <div className="offers-theme-panel absolute right-[62px] top-3 grid w-[265px] gap-3 rounded-xl border border-[var(--line-gold)] px-5 py-4 text-[12px] shadow-xl">
          <div className="flex items-center gap-3"><Gift size={24} className="shrink-0 text-[var(--accent)]" /><span>Tanlangan yo‘nalishlar</span></div>
          <div className="flex items-center gap-3"><Tag size={24} className="shrink-0 text-[var(--accent)]" /><span>Ochiq ko‘rsatilgan narxlar</span></div>
          <div className="flex items-center gap-3"><Crown size={24} className="shrink-0 text-[var(--accent)]" /><span>Turli sayohat turlari</span></div>
        </div>
      </section>

      <div className="mx-auto w-[calc(100%-124px)]">
        <div className="my-3 flex items-center justify-between gap-4">
          <div className="flex min-w-0 gap-3" aria-label="Taklif toifalari">
            {filters.map((item) => (
              <button key={item} type="button" onClick={() => selectFilter(item)} aria-pressed={filter === item}
                className={`h-[39px] whitespace-nowrap rounded-lg border px-4 text-[12px] transition-colors ${filter === item ? "gold-button border-[#e6b643] font-semibold text-black" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                {item}
              </button>
            ))}
          </div>
          <label className="shrink-0 text-[11px] text-[var(--secondary)]">
            <span className="sr-only">Saralash</span>
            <select value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as SortOrder); setCardPage(0); }}
              className="h-[39px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-3 text-[11px] text-[var(--foreground)]">
              <option value="featured">Tavsiya etilgan tartib</option>
              <option value="price-asc">Narx: arzon → qimmat</option>
              <option value="price-desc">Narx: qimmat → arzon</option>
              <option value="name">Nom: alifbo bo‘yicha</option>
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
                    <h2 className="text-[22px] font-semibold">Yana sayohat takliflari</h2>
                    <p className="text-[12px] text-[var(--muted)]">{visibleTours.length} ta yo‘nalishdan o‘zingizga mosini tanlang</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href="/destinations" className="flex h-9 items-center gap-2 rounded-lg border border-[var(--line-gold)] px-3 text-[11px] text-[var(--accent)] hover:bg-[var(--hover)]">Barchasini ko‘rish <ArrowRight size={14} /></Link>
                    <button type="button" aria-label="Oldingi takliflar" disabled={cardPage === 0} onClick={() => setCardPage(cardPage - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)] disabled:opacity-40"><ChevronLeft size={16} /></button>
                    <button type="button" aria-label="Keyingi takliflar" disabled={cardPage >= maxCardPage} onClick={() => setCardPage(cardPage + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)] disabled:opacity-40"><ChevronRight size={16} /></button>
                  </div>
                </div>
                {displayedCards.length > 0 ? (
                  <div className="grid grid-cols-4 gap-3">
                    {displayedCards.map((tour) => <SmallOffer key={tour.id} tour={tour} />)}
                  </div>
                ) : (
                  <div className="flex h-[193px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--muted)]">Bu toifada boshqa yo‘nalish yo‘q.</div>
                )}
              </section>
              <aside className="relative h-[252px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center text-[var(--foreground)]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900')" }}>
                <div className="offers-promo-shade absolute inset-0" />
                <div className="relative flex h-full flex-col items-start justify-center p-5">
                  <h2 className="text-[19px] font-semibold leading-6 text-[var(--accent)]">Orzularingizdagi sayohatni toping</h2>
                  <p className="mt-4 max-w-[210px] text-[12px] leading-5 text-[var(--secondary)]">Barcha yo‘nalishlar va narxlarni bir joyda ko‘ring.</p>
                  <Link href="/destinations" className="gold-button mt-4 flex items-center gap-2 rounded-lg px-4 py-2.5 text-[11px] font-semibold text-black">Yo‘nalishlarni ko‘rish <ArrowRight size={15} /></Link>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
            <Search size={30} className="mb-3 text-[var(--accent)]" />
            <p className="text-lg font-semibold">Bu toifada taklif topilmadi.</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Boshqa toifani tanlang yoki filtrlarni tozalang.</p>
            <button type="button" onClick={resetFilters} className="mt-4 rounded-lg border border-[var(--accent)] px-4 py-2 text-sm text-[var(--accent)] hover:bg-[var(--hover)]">Filtrlarni tozalash</button>
          </div>
        )}
      </div>
    </main>
  );
}

function FeaturedOffer({ tour }: { tour: Tour }) {
  return (
    <article className="group relative h-[292px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#f5c65b]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-black/10" />
      <FavoriteButton slug={tour.slug} name={tour.name} className="absolute right-4 top-4 z-10 h-9 w-9" />
      {tour.badge && <span className="absolute left-6 top-4 rounded-full bg-[#f5c65b] px-4 py-1.5 text-[11px] font-semibold text-black">{tour.badge}</span>}
      <div className="relative flex h-full items-end justify-between gap-4 p-6">
        <div className="max-w-[60%]">
          <p className="text-[10px] tracking-[4px] text-[#f5c65b]">— TANLANGAN SAYOHAT</p>
          <h2 className="mt-2 font-serif text-[42px] leading-none">{tour.name}</h2>
          <p className="mt-2 line-clamp-2 text-[14px] leading-5">{tour.description}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-[11px]"><span className="flex items-center gap-1"><CalendarDays size={15} className="text-[#f5c65b]" />{tour.duration}</span><span className="flex items-center gap-1"><Plane size={15} className="text-[#f5c65b]" />{tour.country}</span></div>
        </div>
        <div className="offers-theme-panel rounded-xl border border-[var(--line-gold)] p-4 text-right shadow-xl">
          <p className="text-xs text-[var(--secondary)]">Narx</p>
          <p className="text-[26px] font-semibold text-[var(--accent)]">{formatPrice(tour.price)}</p>
          <Link href={`/${tour.slug}`} className="gold-button mt-3 flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-[12px] font-semibold text-black">Batafsil ko‘rish <ArrowRight size={15} /></Link>
        </div>
      </div>
    </article>
  );
}

function WideOffer({ tour }: { tour: Tour }) {
  return (
    <article className="group relative overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#f5c65b]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-black/70" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={16} className="absolute right-3 top-2 z-10 h-8 w-8" />
      <div className="relative flex h-full items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          {tour.badge && <span className="absolute left-3 top-2 rounded-full bg-[#f5c65b] px-3 py-1 text-[10px] font-semibold text-black">{tour.badge}</span>}
          <h3 className="text-[19px] font-semibold">{tour.name}</h3>
          <p className="truncate text-[11px] text-[#e2e4e8]">{tour.country}</p>
          <p className="mt-1 flex items-center gap-1 text-[10px] text-[#e2e4e8]"><CalendarDays size={13} className="text-[#f5c65b]" /> {tour.duration} <span className="mx-1">·</span> {tour.category}</p>
        </div>
        <div className="flex shrink-0 items-end gap-3"><div className="text-right"><p className="text-[10px] text-[#d2d5dc]">Narx</p><p className="text-[23px] font-semibold text-[#f5c65b]">{formatPrice(tour.price)}</p></div><Link href={`/${tour.slug}`} aria-label={`${tour.name} taklifini ko‘rish`} className="gold-button mb-1 flex h-8 w-8 items-center justify-center rounded-full text-black"><ArrowRight size={17} /></Link></div>
      </div>
    </article>
  );
}

function SmallOffer({ tour }: { tour: Tour }) {
  return (
    <article className="group relative h-[193px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#f5c65b]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={15} className="absolute right-2 top-2 z-10 h-7 w-7" />
      {tour.badge && <span className="absolute left-2 top-2 max-w-[90%] truncate rounded-full bg-[#f5c65b] px-3 py-1 text-[10px] font-semibold text-black">{tour.badge}</span>}
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-1">
        <div className="min-w-0"><h3 className="truncate text-[13px] font-semibold">{tour.flag} {tour.name}</h3><p className="truncate text-[10px] text-[#d2d5dc]">{tour.country}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-[#d2d5dc]"><Compass size={11} className="text-[#f5c65b]" />{tour.duration}</p></div>
        <div className="shrink-0 text-right"><p className="text-[10px] text-[#d2d5dc]">Narx</p><p className="text-[16px] font-semibold text-[#f5c65b]">{formatPrice(tour.price)}</p><Link href={`/${tour.slug}`} aria-label={`${tour.name} taklifini ko‘rish`} className="gold-button ml-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-black"><ArrowRight size={14} /></Link></div>
      </div>
    </article>
  );
}
