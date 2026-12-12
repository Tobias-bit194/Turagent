"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin, Route, TicketPercent } from "lucide-react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { localizeTour, phrase, tourSearchText } from "@/i18n/content";
import { peopleCount, txt } from "@/i18n/text";
import { tourImage } from "@/features/layout/travelPresentation";
import SafeImage from "@/features/catalog/SafeImage";
import CatalogStatus, { ResourceStatus } from "@/features/catalog/CatalogStatus";
import SearchBar, { type TourSearch } from "@/features/search/SearchBar";
import CatalogTourCard from "@/features/destinations/CatalogTourCard";
import { serviceCategories, tourCategoryIcon } from "@/features/categories/Categories";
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
  const categoryScroller = useRef<HTMLDivElement>(null);
  const [today] = useState(() => new Date().setHours(0, 0, 0, 0));
  const [categoryScroll, setCategoryScroll] = useState({ left: false, right: true });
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
  const previousCategoryLabel = txt(lang, "Oldingi toifalar", "Предыдущие категории", "Previous categories");
  const nextCategoryLabel = txt(lang, "Keyingi toifalar", "Следующие категории", "Next categories");

  function updateCategoryScroll() {
    const element = categoryScroller.current;
    if (!element) return;
    setCategoryScroll({
      left: element.scrollLeft > 1,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    });
  }

  function scrollCategories(direction: -1 | 1) {
    categoryScroller.current?.scrollBy({ left: direction * 180, behavior: "smooth" });
  }

  function categoryTiles(names: string[]) {
    return names.map((name) => {
      const Icon = tourCategoryIcon(name);
      return <Link key={name} href={`/destinations?category=${encodeURIComponent(name)}`}>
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

      <section aria-labelledby="mobile-categories-title">
        <h2 id="mobile-categories-title">{categoryTitle}</h2>
        <div className="mobile-category-strip">
          <div id="mobile-category-list" ref={categoryScroller} className="mobile-category-grid" onScroll={updateCategoryScroll}>
            {categoryTiles(categories)}
            <Link href="/special-offers">
              <span><TicketPercent size={23} /></span><span>{txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}</span>
            </Link>
            {serviceCategories.map(({ id, name, icon: Icon, href }) => <Link key={id} href={href}>
              <span><Icon size={23} /></span><span>{phrase(lang, name)}</span>
            </Link>)}
          </div>
          <button type="button" className="mobile-category-arrow mobile-category-arrow-left" aria-label={previousCategoryLabel} aria-controls="mobile-category-list" disabled={!categoryScroll.left} onClick={() => scrollCategories(-1)}>
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <button type="button" className="mobile-category-arrow mobile-category-arrow-right" aria-label={nextCategoryLabel} aria-controls="mobile-category-list" disabled={!categoryScroll.right} onClick={() => scrollCategories(1)}>
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </section>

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
