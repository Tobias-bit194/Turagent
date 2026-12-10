"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, LayoutGrid, MapPin, Route } from "lucide-react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { localizeTour, phrase, tourSearchText } from "@/i18n/content";
import { peopleCount, txt } from "@/i18n/text";
import { tourImage } from "@/features/layout/travelPresentation";
import MobileSheet from "@/features/layout/MobileSheet";
import SafeImage from "@/features/catalog/SafeImage";
import CatalogStatus, { ResourceStatus } from "@/features/catalog/CatalogStatus";
import SearchBar, { type TourSearch } from "@/features/search/SearchBar";
import CatalogTourCard from "@/features/destinations/CatalogTourCard";
import { tourCategoryIcon } from "@/features/categories/Categories";
import type { useOfferTours } from "@/features/offers/useOfferTours";
import { useAccountBookings } from "@/features/bookings/useAccountBookings";
import type { PageCopy } from "@/services/api/pageCopy";

export default function MobileHome({ query, offers, search, onSearchChange, copy }: {
  query: string;
  offers: ReturnType<typeof useOfferTours>;
  search: TourSearch;
  onSearchChange: (value: TourSearch) => void;
  copy: PageCopy;
}) {
  const lang = useLang();
  const { profile } = useDemoAuth();
  const { tours, loading, error, getTour } = useTours();
  const { data: bookings } = useAccountBookings(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [today] = useState(() => new Date().setHours(0, 0, 0, 0));
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matched = normalizedQuery ? tours.filter((tour) => tourSearchText(tour).toLocaleLowerCase().includes(normalizedQuery)) : tours;
  const featured = !normalizedQuery && !loading && !error ? tours.find((tour) => tour.available !== false) : undefined;
  const featuredCopy = featured && localizeTour(featured, lang);
  const categories = [...new Set(tours.map((tour) => tour.category).filter((category) => category.trim()))];
  const upcoming = bookings.filter((booking) => booking.status === "upcoming" && new Date(booking.startDate + "T00:00:00").getTime() >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const upcomingTour = upcoming && (upcoming.tour ?? getTour(upcoming.tourSlug));
  const upcomingCopy = upcomingTour && localizeTour(upcomingTour, lang);
  const seeAll = txt(lang, "Barchasi", "Все", "View all");
  const categoryTitle = txt(lang, "Toifalar", "Категории", "Categories");

  function categoryTiles(names: string[]) {
    return names.map((name) => {
      const Icon = tourCategoryIcon(name);
      return <Link key={name} href={`/destinations?category=${encodeURIComponent(name)}`} onClick={() => setCategoriesOpen(false)}>
        <span><Icon size={23} /></span><span>{phrase(lang, name)}</span>
      </Link>;
    });
  }

  return (
    <main className="mobile-home">
      <div className="mobile-home-intro">
        <h1>{profile?.firstName ? txt(lang, `Salom, ${profile.firstName}!`, `Здравствуйте, ${profile.firstName}!`, `Hello, ${profile.firstName}!`) : copy.hero || txt(lang, "Sayohatni boshlang", "Начните путешествие", "Start exploring")}</h1>
        <SearchBar mobile value={search} onChange={onSearchChange} />
      </div>

      {loading && !normalizedQuery && <div className="mobile-featured mobile-featured-loading" aria-hidden="true" />}
      {featured && featuredCopy && <Link href={`/${featured.slug}`} className="mobile-featured">
        <SafeImage src={tourImage(featured)} alt="" fill sizes="(max-width: 640px) calc(100vw - 32px), 720px" loading="eager" />
        <div className="mobile-featured-copy">
          <span className="mobile-featured-label">{txt(lang, "Tavsiya etamiz", "Рекомендуем", "Featured")}</span>
          <h2>{featuredCopy.name}</h2>
          <p><MapPin size={16} /> {featuredCopy.country} {featuredCopy.duration && <><span aria-hidden="true">·</span> {featuredCopy.duration}</>}</p>
          <span className="mobile-featured-action">{txt(lang, "Batafsil", "Подробнее", "Explore")} <ArrowRight size={18} /></span>
        </div>
      </Link>}

      {upcoming && <section aria-labelledby="mobile-upcoming-title">
        <h2 id="mobile-upcoming-title">{txt(lang, "Navbatdagi sayohat", "Ближайшая поездка", "Upcoming trip")}</h2>
        <Link href={`/bookings?booking=${encodeURIComponent(upcoming.id)}`} className="mobile-upcoming">
          <span className="mobile-upcoming-photo"><SafeImage src={tourImage(upcomingTour)} alt="" fill sizes="64px" /></span>
          <span><strong>{upcomingCopy?.name ?? upcoming.tourSlug}</strong>
            <span><CalendarDays size={14} /><time dateTime={upcoming.startDate}>{new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(upcoming.startDate))}</time> · {peopleCount(lang, upcoming.travelers)}</span>
          </span><ChevronRight size={19} />
        </Link>
      </section>}

      {categories.length > 0 && <section aria-labelledby="mobile-categories-title">
        <h2 id="mobile-categories-title">{categoryTitle}</h2>
        <div className="mobile-category-grid">
          {categoryTiles(categories.slice(0, categories.length > 4 ? 3 : 4))}
          {categories.length > 4 && <button type="button" aria-haspopup="dialog" onClick={() => setCategoriesOpen(true)}><span><LayoutGrid size={23} /></span><span>{seeAll}</span></button>}
        </div>
        {categoriesOpen && <MobileSheet title={categoryTitle} onClose={() => setCategoriesOpen(false)}><div className="mobile-category-grid">{categoryTiles(categories)}</div></MobileSheet>}
      </section>}

      <section id="mobile-destinations" aria-labelledby="mobile-destinations-title">
        <div className="mobile-section-heading">
          <h2 id="mobile-destinations-title">{normalizedQuery ? txt(lang, "Qidiruv natijalari", "Результаты поиска", "Search results") : txt(lang, "Ommabop manzillar", "Популярные направления", "Popular destinations")}</h2>
          <Link href={normalizedQuery ? `/destinations?q=${encodeURIComponent(query)}` : "/destinations"}>{seeAll} <ArrowRight size={16} /></Link>
        </div>
        <CatalogStatus count={2} />
        {!loading && !error && tours.length > 0 && (matched.length > 0 ? <div className="mobile-tour-grid">{matched.slice(0, 6).map((tour) => <CatalogTourCard key={tour.id} tour={tour} view="grid" />)}</div> : <p role="status">{txt(lang, "Yo‘nalishlar topilmadi.", "Направления не найдены.", "No destinations found.")}</p>)}
      </section>

      {!loading && !error && (offers.loading || offers.error || offers.tours.length > 0) && <section id="mobile-offers" aria-labelledby="mobile-offers-title">
        <div className="mobile-section-heading"><h2 id="mobile-offers-title">{txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}</h2><Link href="/special-offers">{seeAll} <ArrowRight size={16} /></Link></div>
        <ResourceStatus loading={offers.loading} error={offers.error} retry={offers.reload} count={2} />
        {!offers.loading && !offers.error && <div className="mobile-tour-grid">{offers.tours.slice(0, 4).map((tour) => <CatalogTourCard key={tour.id} tour={tour} view="grid" />)}</div>}
      </section>}

      <Link href="/trip-builder" className="mobile-plan-link">
        <span><Route size={24} /></span>
        <span><strong>{txt(lang, "Sayohat tuzing", "Соберите путешествие", "Build a trip")}</strong><small>{txt(lang, "Parvoz, turar joy va taassurotlar", "Перелёт, проживание и впечатления", "Flights, stays and experiences")}</small></span>
        <ChevronRight size={21} />
      </Link>
    </main>
  );
}
