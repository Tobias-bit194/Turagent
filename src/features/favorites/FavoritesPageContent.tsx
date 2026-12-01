"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarDays, Compass, Globe2, Heart, MapPin, Plane, Sparkles } from "lucide-react";

import { useFavorites } from "@/context/FavoritesContext";
import { useLang } from "@/context/LanguageContext";
import { tours } from "@/data/tours";
import { localizeTour, phrase } from "@/i18n/content";
import { txt } from "@/i18n/text";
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
  const lang = useLang();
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
          <p className="text-[12px] tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#1F7071]">{txt(lang, "Sevimli", "Избранные", "Favorite")}</span> {txt(lang, "yo‘nalishlar", "направления", "destinations")}</h1>
          <p className="mt-1 text-[21px] text-[#FFFFFF]">{txt(lang, "Sizga yoqqan sayohatlar bir joyda saqlanadi", "Понравившиеся поездки хранятся в одном месте", "Trips you like are saved in one place")}</p>
        </div>
      </section>

      <div className="mx-auto w-[calc(100%-124px)]">
        <div className="my-3 flex items-center justify-between gap-4">
          <div className="flex gap-3" aria-label={txt(lang, "Sevimli sayohat turlari", "Типы избранных поездок", "Favorite trip types")}>
            {filters.map(({ label, icon: Icon }) => {
              const count = label === "Barchasi" ? savedTours.length : savedTours.filter((tour) => tour.category === label).length;
              return (
                <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}
                  className={`flex h-[49px] items-center gap-3 whitespace-nowrap rounded-lg border px-5 text-[15px] transition-colors ${filter === label ? "gold-button border-[#1F7071] font-semibold text-black" : "border-[var(--line)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)]"}`}>
                  <Icon size={18} fill={filter === label && label === "Barchasi" ? "currentColor" : "none"} />
                  {phrase(lang, label)} ({ready ? count : "…"})
                </button>
              );
            })}
          </div>
          <label className="shrink-0">
            <span className="sr-only">{txt(lang, "Sevimlilarni saralash", "Сортировка избранного", "Sort favorites")}</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="h-[49px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] px-4 text-[14px] text-[var(--foreground)]">
              <option value="newest">{txt(lang, "Yangi qo‘shilgan", "Недавно добавленные", "Recently added")}</option>
              <option value="price-asc">{txt(lang, "Narx: arzonidan", "Цена: сначала дешевле", "Price: low to high")}</option>
              <option value="price-desc">{txt(lang, "Narx: qimmatidan", "Цена: сначала дороже", "Price: high to low")}</option>
              <option value="name">{txt(lang, "Nom: alifbo bo‘yicha", "Название: по алфавиту", "Name: A to Z")}</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_365px] items-start gap-4">
          <section aria-label={txt(lang, "Saqlangan sayohatlar", "Сохранённые поездки", "Saved trips")} className="min-w-0">
            {!ready ? (
              <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]">{txt(lang, "Sevimli yo‘nalishlar yuklanmoqda...", "Избранные направления загружаются...", "Favorite destinations are loading...")}</div>
            ) : savedTours.length === 0 ? (
              <EmptyState title={txt(lang, "Hozircha sevimli yo‘nalishlar yo‘q.", "Пока нет избранных направлений.", "No favorite destinations yet.")} description={txt(lang, "Yoqqan sayohatlaringizni yurakcha orqali shu yerga saqlang.", "Сохраняйте понравившиеся поездки сердцем.", "Save trips you like with the heart icon.")} action={txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")} />
            ) : visibleTours.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
                <Compass size={34} className="text-[var(--accent)]" />
                <h2 className="mt-3 text-xl font-semibold">{txt(lang, "Bu turda saqlangan sayohat yo‘q.", "В этом типе сохранённых поездок нет.", "No saved trips of this type.")}</h2>
                <p className="mt-2 text-base text-[var(--muted)]">{txt(lang, "Barcha sevimli yo‘nalishlarni ko‘rishingiz mumkin.", "Можно посмотреть все избранные направления.", "You can view all favorite destinations.")}</p>
                <button type="button" onClick={() => setFilter("Barchasi")} className="mt-5 rounded-lg border border-[var(--line-gold)] px-5 py-2 text-base text-[var(--accent)] hover:bg-[var(--hover)]">{txt(lang, "Barchasini ko‘rish", "Показать все", "View all")}</button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {visibleTours.map((tour) => <FavoriteTourCard key={tour.slug} tour={tour} />)}
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <section className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5 shadow-lg">
              <div className="flex items-center gap-3 text-[var(--accent)]"><Heart size={26} fill="currentColor" /><h2 className="text-[21px] font-semibold">{txt(lang, "Sevimli yo‘nalishlaringiz", "Ваши избранные направления", "Your favorite destinations")}</h2></div>
              <p className="mt-4 text-[15px] leading-6 text-[var(--secondary)]">{txt(lang, "Sizga yoqqan sayohatlarni saqlang va keyinroq oson toping.", "Сохраняйте понравившиеся поездки и легко находите их позже.", "Save trips you like and find them easily later.")}</p>
              <div className="my-4 border-t border-[var(--line-soft)]" />
              <div className="space-y-3 text-[14px] text-[var(--secondary)]">
                <p className="flex items-center gap-3"><Heart size={16} className="text-[var(--accent)]" /> {txt(lang, `${ready ? savedTours.length : "…"} ta saqlangan yo‘nalish`, `${ready ? savedTours.length : "…"} сохранённых направлений`, `${ready ? savedTours.length : "…"} saved destinations`)}</p>
                <p className="flex items-center gap-3"><Compass size={16} className="text-[var(--accent)]" /> {txt(lang, "Sayohat turiga qarab ajrating", "Фильтруйте по типу поездки", "Filter by trip type")}</p>
                <p className="flex items-center gap-3"><Sparkles size={16} className="text-[var(--accent)]" /> {txt(lang, "Narx yoki nom bo‘yicha saralang", "Сортируйте по цене или названию", "Sort by price or name")}</p>
                <p className="flex items-center gap-3"><Heart size={16} className="text-[var(--accent)]" /> {txt(lang, "Yurakchani bosib ro‘yxatdan olib tashlang", "Уберите из списка нажатием на сердце", "Remove from the list with the heart")}</p>
              </div>
              <p className="mt-4 text-[13px] leading-5 text-[var(--muted)]">{txt(lang, "Ro‘yxat ushbu brauzerda saqlanadi.", "Список хранится в этом браузере.", "The list is stored in this browser.")}</p>
            </section>

            <section className="relative h-[254px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }}>
              <div className="favorites-promo-shade absolute inset-0" />
              <div className="relative flex h-full flex-col items-start justify-end p-5">
                <h2 className="max-w-[245px] text-[23px] font-semibold leading-7">{txt(lang, "Yana ko‘proq sayohatlar kashf eting!", "Откройте ещё больше поездок!", "Discover more trips!")}</h2>
                <p className="mt-2 max-w-[270px] text-[14px] leading-5 text-[var(--secondary)]">{txt(lang, "Yangi yo‘nalishlarni ko‘rib, sevimlilar ro‘yxatingizni kengaytiring.", "Смотрите новые направления и расширяйте список избранного.", "Browse new destinations and grow your favorites list.")}</p>
                <Link href="/destinations" className="gold-button mt-4 flex items-center gap-3 rounded-lg px-5 py-3 text-[14px] font-semibold text-black">{txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")} <ArrowRight size={16} /></Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function FavoriteTourCard({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  return (
    <article className="group relative h-[262px] overflow-hidden rounded-xl border border-[var(--line-gold)] text-white transition-colors hover:border-[#1F7071]">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#121716] via-[#121716]/45 to-[#121716]/10" />
      <Link href={`/${tour.slug}`} aria-label={txt(lang, `${tour.name} sahifasini ko‘rish`, `Открыть страницу ${tour.name}`, `Open the ${tour.name} page`)} className="absolute inset-0 z-10" />
      <FavoriteButton slug={tour.slug} name={tour.name} iconSize={23} className="absolute right-3 top-3 z-20 h-10 w-10" />
      <div className="absolute inset-x-4 bottom-4">
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-[21px] font-semibold">{tour.name}</h2>
            <p className="mt-1 truncate text-[14px] text-[#D4F3F3]">{tour.flag} &nbsp;{tour.country}</p>
          </div>
          <div className="shrink-0 text-right"><p className="text-[23px] font-semibold text-[#1F7071]">${tour.price.toLocaleString("en-US")}</p><p className="text-[13px] text-[#D4F3F3]">{txt(lang, "/ kishi", "/ чел.", "/ person")}</p></div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/25 pt-2 text-[13px]">
          <div className="min-w-0 space-y-1 text-[#D4F3F3]">
            <p className="flex items-center gap-1"><CalendarDays size={14} className="text-[#1F7071]" />{tour.duration}</p>
            <p className="flex items-center gap-1 truncate"><Compass size={14} className="shrink-0 text-[#1F7071]" />{tour.category}</p>
          </div>
          <Link href={`/${tour.slug}`} className="gold-button relative z-20 flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-black">{txt(lang, "Batafsil ko‘rish", "Подробнее", "View details")} <ArrowRight size={15} /></Link>
        </div>
      </div>
    </article>
  );
}

function EmptyState({ title, description, action }: { title: string; description: string; action: string }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--selected)] text-[var(--accent)]"><Heart size={30} /></div>
      <h2 className="mt-5 font-serif text-[27px]">{title}</h2>
      <p className="mt-2 text-base text-[var(--muted)]">{description}</p>
      <Link href="/destinations" className="gold-button mt-6 flex items-center gap-2 rounded-lg px-5 py-3 text-base font-semibold text-black">{action} <ArrowRight size={16} /></Link>
    </div>
  );
}
