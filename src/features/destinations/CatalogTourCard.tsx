"use client";

import Image from "@/features/catalog/SafeImage";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Tag } from "lucide-react";
import type { Tour } from "@/types/tour";
import { homeTourImages } from "@/data/home-images";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";
import FavoriteButton from "@/features/favorites/FavoriteButton";

export default function CatalogTourCard({ tour, view }: { tour: Tour; view: "grid" | "list" }) {
  const lang = useLang();
  const content = localizeTour(tour, lang);
  const image = homeTourImages[tour.slug];

  return (
    <article className={`catalog-card catalog-card-${view}`}>
      <Link className="catalog-card-link" href={`/${tour.slug}`} aria-label={txt(lang, `${content.name} sahifasini ko‘rish`, `Открыть страницу: ${content.name}`, `View ${content.name}`)}>
        <div className="catalog-card-photo">
          <Image src={tour.preferCatalogImage ? tour.image : image?.src || tour.image} alt="" fill sizes={view === "list" ? "(max-width: 640px) 34vw, (max-width: 900px) 30vw, 340px" : "(max-width: 340px) calc(100vw - 32px), (max-width: 900px) 46vw, (min-width: 1600px) 320px, 30vw"} style={{ objectPosition: tour.preferCatalogImage ? "center" : image?.position || "center" }} />
          {content.badge && <span className="catalog-card-badge">{content.badge}</span>}
        </div>
        <div className="catalog-card-info">
          <p className="catalog-card-country"><MapPin size={14} /><span>{tour.flag} {content.country}</span></p>
          <h3>{content.name}</h3>
          <div className="catalog-card-meta">
            <span><CalendarDays size={15} />{content.duration}</span>
            <span><Tag size={15} />{content.category}</span>
          </div>
          <div className="catalog-card-bottom">
            <div className="catalog-card-price"><span>{txt(lang, "dan", "от", "from")}</span><strong>${tour.price.toLocaleString("en-US")}</strong></div>
            <span className="catalog-card-detail">{txt(lang, "Batafsil", "Подробнее", "Details")}<ArrowUpRight size={17} /></span>
          </div>
        </div>
      </Link>
      <FavoriteButton slug={tour.slug} name={content.name} iconSize={19} className="catalog-card-favorite" />
    </article>
  );
}
