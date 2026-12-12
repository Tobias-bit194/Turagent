"use client";

import Link from "next/link";
import Image from "@/features/catalog/SafeImage";
import CatalogTourCard from "@/features/destinations/CatalogTourCard";
import { homeImages, homeTourImages } from "@/data/home-images";
import { useState } from "react";
import {
  ArrowRight, CalendarDays, ChevronLeft, ChevronRight,
  Compass, Crown, Gift, Plane, Search, Tag,
} from "lucide-react";

import CatalogStatus from "@/features/catalog/CatalogStatus";
import ThemedSelect from "@/features/layout/ThemedSelect";
import { useOfferTours } from "./useOfferTours";
import type { Tour } from "@/types/tour";
import FavoriteButton from "@/features/favorites/FavoriteButton";
import { useLang } from "@/context/LanguageContext";
import { localizeTour, phrase } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Filter = string;
type SortOrder = "featured" | "price-asc" | "price-desc" | "name";

const initialFilters: Filter[] = [
  "Barchasi", "Top tanlov", "Mashhur", "Yangi yo‘nalish",
  "Ajoyib manzil", "Dam olish", "Shahar sayohati", "Madaniy sayohat",
];

// Preserve the existing order; every entry points to an existing tour.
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

import type { PageCopy } from "@/services/api/pageCopy";

export default function OffersCatalog({ copy }: { copy: PageCopy }) {
  const { tours, loading, error: catalogError } = useOfferTours();
  const [filter, setFilter] = useState<Filter>("Barchasi");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [cardPage, setCardPage] = useState(0);
  const lang = useLang();

  const filters = [...new Set([...initialFilters, ...tours.flatMap((tour) => [tour.badge, tour.category]).filter((value): value is string => Boolean(value))])];
  const orderedTours = featuredSlugs
    .map((slug) => tours.find((tour) => tour.slug === slug))
    .filter((tour): tour is Tour => Boolean(tour));
  orderedTours.push(...tours.filter((tour) => !featuredSlugs.includes(tour.slug) && (tour.badge || tour.category)));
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
    <main>
      <section className="offers-hero">
        <Image src={homeImages.maldives} alt="" fill priority sizes="100vw" className="offers-hero-photo" />
        <div className="offers-hero-gradient" aria-hidden="true" />
        <div className="offers-hero-content">
          <div>
            <p className="offers-eyebrow">— LUXURY TRIP</p>
            <h1>{copy.hero || txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}</h1>
            <p className="offers-hero-description">{copy.description || txt(lang, "Sayohatingiz uchun tanlangan yo‘nalishlar", "Направления, выбранные для вашей поездки", "Destinations chosen for your trip")}</p>
          </div>
          <div className="offers-info-panel">
            <div><Gift size={22} /><span>{txt(lang, "Tanlangan yo‘nalishlar", "Выбранные направления", "Selected destinations")}</span></div>
            <div><Tag size={22} /><span>{txt(lang, "Ochiq ko‘rsatilgan narxlar", "Открыто указанные цены", "Prices shown openly")}</span></div>
            <div><Crown size={22} /><span>{txt(lang, "Turli sayohat turlari", "Разные типы поездок", "Different trip types")}</span></div>
          </div>
        </div>
      </section>

      <div className="offers-container">
        <Link href="/trip-builder" className="offers-builder">
          <div className="offers-builder-photo" aria-hidden="true"><Image src={homeImages.hero} alt="" fill sizes="35vw" /></div>
          <div className="offers-builder-copy">
            <Compass size={30} />
            <div>
              <h2>{txt(lang, "O‘z sayohatingizni yarating", "Создайте своё путешествие", "Create your own trip")}</h2>
              <p>{txt(lang, "Parvoz, turar joy, transport va diqqatga sazovor joylarni o‘zingiz yig‘ib, taxminiy smetani ko‘ring.", "Соберите перелёт, жильё, транспорт и места и сразу увидьте ориентировочную смету.", "Assemble a flight, stay, transport, and places, then see an indicative estimate.")}</p>
            </div>
          </div>
          <span className="offers-button">{txt(lang, "Sayohat tuzish", "Собрать поездку", "Build a trip")}<ArrowRight size={18} /></span>
        </Link>

        <div className="offers-toolbar">
          <div className="offers-filters" aria-label={txt(lang, "Taklif toifalari", "Категории предложений", "Offer categories")}>
            {filters.map((item) => (
              <button key={item} type="button" onClick={() => selectFilter(item)} aria-pressed={filter === item} className="offers-filter">
                {phrase(lang, item)}
              </button>
            ))}
          </div>
          <label className="offers-sort">
            <span>{txt(lang, "Saralash", "Сортировка", "Sort")}</span>
            <ThemedSelect value={sortOrder} onValueChange={(order) => { setSortOrder(order as SortOrder); setCardPage(0); }} aria-label={txt(lang, "Saralash", "Сортировка", "Sort")} className="offers-sort-select">
              <option value="featured">{txt(lang, "Tavsiya etilgan tartib", "Рекомендуемый порядок", "Featured order")}</option>
              <option value="price-asc">{txt(lang, "Narx: arzon → qimmat", "Цена: дешевле → дороже", "Price: low → high")}</option>
              <option value="price-desc">{txt(lang, "Narx: qimmat → arzon", "Цена: дороже → дешевле", "Price: high → low")}</option>
              <option value="name">{txt(lang, "Nom: alifbo bo‘yicha", "Название: по алфавиту", "Name: A to Z")}</option>
            </ThemedSelect>
          </label>
        </div>

        <CatalogStatus />
        {!loading && !catalogError && (primary ? (
          <>
            <div className={`offers-featured-grid ${sideTours.length ? "offers-with-side" : ""}`}>
              <FeaturedOffer tour={primary} />
              {sideTours.length > 0 && <div className="offers-side-grid" style={{ gridTemplateRows: `repeat(${sideTours.length}, minmax(0, 1fr))` }}>
                {sideTours.map((tour) => <WideOffer key={tour.id} tour={tour} />)}
              </div>}
            </div>

            <div className="offers-more-layout">
              <section className="offers-more">
                <div className="offers-more-heading">
                  <div>
                    <h2>{txt(lang, "Yana sayohat takliflari", "Ещё предложения поездок", "More travel offers")}</h2>
                    <p>{txt(lang, `${visibleTours.length} ta yo‘nalishdan o‘zingizga mosini tanlang`, `Выберите подходящее из ${visibleTours.length} направлений`, `Choose one of ${visibleTours.length} destinations`)}</p>
                  </div>
                  <div className="offers-carousel-controls">
                    <Link href="/destinations" className="offers-text-link">{txt(lang, "Barchasini ko‘rish", "Смотреть все", "View all")}<ArrowRight size={16} /></Link>
                    <button type="button" aria-label={txt(lang, "Oldingi takliflar", "Предыдущие предложения", "Previous offers")} disabled={cardPage === 0} onClick={() => setCardPage(cardPage - 1)} className="offers-arrow"><ChevronLeft size={18} /></button>
                    <button type="button" aria-label={txt(lang, "Keyingi takliflar", "Следующие предложения", "Next offers")} disabled={cardPage >= maxCardPage} onClick={() => setCardPage(cardPage + 1)} className="offers-arrow"><ChevronRight size={18} /></button>
                  </div>
                </div>
                {displayedCards.length > 0 ? (
                  <div className="offers-carousel">
                    {displayedCards.map((tour) => <SmallOffer key={tour.id} tour={tour} />)}
                  </div>
                ) : (
                  <div className="offers-empty-more">{txt(lang, "Bu toifada boshqa yo‘nalish yo‘q.", "В этой категории больше нет направлений.", "No more destinations in this category.")}</div>
                )}
              </section>
              <aside className="offers-dream">
                <Image src={homeImages.flight} alt="" fill sizes="360px" />
                <div className="offers-dream-shade" aria-hidden="true" />
                <div className="offers-dream-copy">
                  <h2>{txt(lang, "Orzularingizdagi sayohatni toping", "Найдите поездку мечты", "Find the trip you want")}</h2>
                  <p>{txt(lang, "Barcha yo‘nalishlar va narxlarni bir joyda ko‘ring.", "Смотрите все направления и цены в одном месте.", "See every destination and price in one place.")}</p>
                  <Link href="/destinations" className="offers-button">{txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")}<ArrowRight size={17} /></Link>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="offers-empty">
            <Search size={30} />
            <p>{txt(lang, "Bu toifada taklif topilmadi.", "В этой категории предложений нет.", "No offers in this category.")}</p>
            <p>{txt(lang, "Boshqa toifani tanlang yoki filtrlarni tozalang.", "Выберите другую категорию или сбросьте фильтры.", "Choose another category or clear the filters.")}</p>
            <button type="button" onClick={resetFilters} className="offers-button">{txt(lang, "Filtrlarni tozalash", "Сбросить фильтры", "Clear filters")}</button>
          </div>
        ))}
      </div>
    </main>
  );
}

function FeaturedOffer({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  const image = homeTourImages[source.slug];
  return (
    <article className="offers-featured">
      <div className="offers-featured-photo">
        <Image src={image?.src || tour.image} alt="" fill sizes="55vw" style={{ objectPosition: image?.position || "center" }} />
        {tour.badge && <span className="offers-badge">{tour.badge}</span>}
      </div>
      <FavoriteButton slug={tour.slug} name={tour.name} className="offers-favorite" />
      <div className="offers-featured-info">
        <p className="offers-eyebrow">{txt(lang, "— TANLANGAN SAYOHAT", "— ВЫБРАННАЯ ПОЕЗДКА", "— SELECTED TRIP")}</p>
        <h2>{tour.name}</h2>
        <p className="offers-featured-description">{tour.description}</p>
        <div className="offers-tour-meta">
          <span><CalendarDays size={16} />{tour.duration}</span>
          <span><Plane size={16} />{tour.country}</span>
          <span><Tag size={16} />{tour.category}</span>
        </div>
        <div className="offers-price-row">
          <div><span>{txt(lang, "Narx", "Цена", "Price")}</span><strong>{formatPrice(tour.price)}</strong></div>
          <Link href={`/${tour.slug}`} className="offers-button">{txt(lang, "Batafsil ko‘rish", "Подробнее", "View details")}<ArrowRight size={17} /></Link>
        </div>
      </div>
    </article>
  );
}

function WideOffer({ tour }: { tour: Tour }) {
  return <CatalogTourCard tour={tour} view="list" />;
}

function SmallOffer({ tour }: { tour: Tour }) {
  return <CatalogTourCard tour={tour} view="grid" />;
}
