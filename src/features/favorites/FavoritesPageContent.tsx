"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarDays, Compass, Globe2, Heart, MapPin, Plane, Sparkles } from "lucide-react";

import { useFavorites } from "@/context/FavoritesContext";
import { tours } from "@/data/tours";
import type { Tour } from "@/types/tour";
import FavoriteButton from "./FavoriteButton";

type Filter = "Barchasi" | "Dam olish" | "Shahar sayohati" | "Madaniy sayohat";
type SortOrder = "newest" | "price-asc" | "price-desc" | "name";

const filters: { label: Filter; icon: typeof Heart }[] = [
  { label: "Barchasi", icon: Heart },
  { label: "Dam olish", icon: Plane },
  { label: "Shahar sayohati", icon: MapPin },
  { label: "Madaniy sayohat", icon: Globe2 },
];

export default function FavoritesPageContent() {
  const { slugs, ready } = useFavorites();
  const [filter, setFilter] = useState<Filter>("Barchasi");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const savedTours = tours.filter((tour) => slugs.includes(tour.slug));
  const filteredTours = savedTours.filter((tour) => filter === "Barchasi" || tour.category === filter);
  const visibleTours = [...filteredTours].sort((first, second) => {
    if (sortOrder === "price-asc") return first.price - second.price;
    if (sortOrder === "price-desc") return second.price - first.price;
    if (sortOrder === "name") return first.name.localeCompare(second.name, "uz");
    return slugs.indexOf(second.slug) - slugs.indexOf(first.slug);
  });

  return (
    <main className="pb-12">
      <section className="relative h-[210px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }} />
        <div className="favorites-hero-shade absolute inset-0" />
        <div className="favorites-hero-edge absolute inset-x-0 bottom-0 h-14" />
        <div className="relative mx-auto w-[calc(100%-124px)] pt-7">
          <p className="text-[10px] tracking-[6px] text-[#f5c65b]">— LUXURY TRAVEL</p>
          <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#f5c65b]">Sevimli</span> yo‘nalishlar</h1>
          <p className="mt-1 text-[19px] text-[#f0f0f0]">Sizga yoqqan sayohatlar bir joyda saqlanadi</p>
        </div>
      </section>

      <div className="mx-auto w-[calc(100%-124px)]">
        <div className="my-3 flex items-center justify-between gap-4">
          <div className="flex gap-3" aria-label="Sevimli sayohat turlari">
            {filters.map(({ label, icon: Icon }) => {
              const count = label === "Barchasi" ? savedTours.length : savedTours.filter((tour) => tour.category === label).length;
              return (
                <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}
                  className={`flex h-[49px] items-center gap-3 whitespace-nowrap rounded-lg border px-5 text-[13px] transition-colors ${filter === label ? "gold-button border-[#e6b643] font-semibold text-black" : "border-[var(--line)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)]"}`}>
                  <Icon size={18} fill={filter === label && label === "Barchasi" ? "currentColor" : "none"} />
                  {label} ({ready ? count : "…"})
                </button>
              );
            })}
          </div>
          <label className="shrink-0">
            <span className="sr-only">Sevimlilarni saralash</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="h-[49px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-4 text-[12px] text-[var(--foreground)]">
              <option value="newest">Yangi qo‘shilgan</option>
              <option value="price-asc">Narx: arzonidan</option>
              <option value="price-desc">Narx: qimmatidan</option>
              <option value="name">Nom: alifbo bo‘yicha</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_365px] items-start gap-4">
          <section aria-label="Saqlangan sayohatlar" className="min-w-0">
            {!ready ? (
              <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]">Sevimli yo‘nalishlar yuklanmoqda...</div>
            ) : savedTours.length === 0 ? (
              <EmptyState title="Hozircha sevimli yo‘nalishlar yo‘q." description="Yoqqan sayohatlaringizni yurakcha orqali shu yerga saqlang." />
            ) : visibleTours.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
                <Compass size={34} className="text-[var(--accent)]" />
                <h2 className="mt-3 text-xl font-semibold">Bu turda saqlangan sayohat yo‘q.</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">Barcha sevimli yo‘nalishlarni ko‘rishingiz mumkin.</p>
                <button type="button" onClick={() => setFilter("Barchasi")} className="mt-5 rounded-lg border border-[var(--line-gold)] px-5 py-2 text-sm text-[var(--accent)] hover:bg-[var(--hover)]">Barchasini ko‘rish</button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {visibleTours.map((tour) => <FavoriteTourCard key={tour.slug} tour={tour} />)}
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <section className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5 shadow-lg">
              <div className="flex items-center gap-3 text-[var(--accent)]"><Heart size={26} fill="currentColor" /><h2 className="text-[19px] font-semibold">Sevimli yo‘nalishlaringiz</h2></div>
              <p className="mt-4 text-[13px] leading-6 text-[var(--secondary)]">Sizga yoqqan sayohatlarni saqlang va keyinroq oson toping.</p>
              <div className="my-4 border-t border-[var(--line-soft)]" />
              <div className="space-y-3 text-[12px] text-[var(--secondary)]">
                <p className="flex items-center gap-3"><Heart size={16} className="text-[var(--accent)]" /> {ready ? savedTours.length : "…"} ta saqlangan yo‘nalish</p>
                <p className="flex items-center gap-3"><Compass size={16} className="text-[var(--accent)]" /> Sayohat turiga qarab ajrating</p>
                <p className="flex items-center gap-3"><Sparkles size={16} className="text-[var(--accent)]" /> Narx yoki nom bo‘yicha saralang</p>
                <p className="flex items-center gap-3"><Heart size={16} className="text-[var(--accent)]" /> Yurakchani bosib ro‘yxatdan olib tashlang</p>
              </div>
              <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">Ro‘yxat ushbu brauzerda saqlanadi.</p>
            </section>

            <section className="relative h-[254px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }}>
              <div className="favorites-promo-shade absolute inset-0" />
              <div className="relative flex h-full flex-col items-start justify-end p-5">
                <h2 className="max-w-[245px] text-[21px] font-semibold leading-7">Yana ko‘proq sayohatlar kashf eting!</h2>
                <p className="mt-2 max-w-[270px] text-[12px] leading-5 text-[var(--secondary)]">Yangi yo‘nalishlarni ko‘rib, sevimlilar ro‘yxatingizni kengaytiring.</p>
                <Link href="/destinations" className="gold-button mt-4 flex items-center gap-3 rounded-lg px-5 py-3 text-[12px] font-semibold text-black">Yo‘nalishlarni ko‘rish <ArrowRight size={16} /></Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function FavoriteTourCard({ tour }: { tour: Tour }) {
  return (
    <article className="group relative h-[262px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#f5c65b]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
      <Link href={`/${tour.slug}`} aria-label={`${tour.name} sahifasini ko‘rish`} className="absolute inset-0 z-10" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={23} className="absolute right-3 top-3 z-20 h-10 w-10" />
      <div className="absolute inset-x-4 bottom-4">
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-[19px] font-semibold">{tour.name}</h2>
            <p className="mt-1 truncate text-[12px] text-[#e4e6eb]">{tour.flag} &nbsp;{tour.country}</p>
          </div>
          <div className="shrink-0 text-right"><p className="text-[21px] font-semibold text-[#f5c65b]">${tour.price.toLocaleString("en-US")}</p><p className="text-[11px] text-[#e4e6eb]">/ kishi</p></div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/25 pt-2 text-[11px]">
          <div className="min-w-0 space-y-1 text-[#e4e6eb]">
            <p className="flex items-center gap-1"><CalendarDays size={14} className="text-[#f5c65b]" />{tour.duration}</p>
            <p className="flex items-center gap-1 truncate"><Compass size={14} className="shrink-0 text-[#f5c65b]" />{tour.category}</p>
          </div>
          <Link href={`/${tour.slug}`} className="gold-button relative z-20 flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-black">Batafsil ko‘rish <ArrowRight size={15} /></Link>
        </div>
      </div>
    </article>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--selected)] text-[var(--accent)]"><Heart size={30} /></div>
      <h2 className="mt-5 font-serif text-[27px]">{title}</h2>
      <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
      <Link href="/destinations" className="gold-button mt-6 flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-black">Yo‘nalishlarni ko‘rish <ArrowRight size={16} /></Link>
    </div>
  );
}
