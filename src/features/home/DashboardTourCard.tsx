"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Tour } from "@/types/tour";
import FavoriteButton from "@/features/favorites/FavoriteButton";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";

export default function DashboardTourCard({ tour, showBadge = false }: { tour: Tour; showBadge?: boolean }) {
  const lang = useLang();
  const view = localizeTour(tour, lang);
  return (
    <article className="lt-tour-card lt-surface">
      <Link href={`/${tour.slug}`} className="lt-tour-link" aria-label={txt(lang, `${view.name} sahifasini ko‘rish`, `Открыть страницу: ${view.name}`, `View ${view.name}`)}>
        <div className="lt-tour-image" style={{ backgroundImage: `url('${tour.image}')` }} />
        <div className="lt-tour-info">
          <h3>{view.name}</h3>
          <p className="lt-tour-country">{view.country}</p>
          <div className="lt-tour-bottom">
            <div><span>{txt(lang, "dan", "от", "from")}</span><strong>${tour.price.toLocaleString("en-US")}</strong></div>
            <span className="lt-tour-arrow"><ArrowRight size={18} /></span>
          </div>
        </div>
      </Link>
      {showBadge && view.badge && <span className="lt-tour-badge">{view.badge}</span>}
      <FavoriteButton slug={tour.slug} name={view.name} iconSize={19} className="lt-tour-favorite" />
    </article>
  );
}
