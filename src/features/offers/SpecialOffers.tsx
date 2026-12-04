"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import HomeTourCard from "@/features/home/HomeTourCard";
import { homeImages } from "@/data/home-images";

import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function SpecialOffers() {
  const { tours } = useTours();
  const lang = useLang();
  const [offerPage, setOfferPage] = useState(0);
  const order = ["dubai-detail-page", "maldives-detail-page", "paris-detail-page", "tokyo-detail-page"];
  const offerOrder = [...tours].filter((tour) => tour.badge || tour.category).sort((a, b) => (order.indexOf(a.slug) < 0 ? 99 : order.indexOf(a.slug)) - (order.indexOf(b.slug) < 0 ? 99 : order.indexOf(b.slug)));
  const offset = Math.min(offerPage, Math.max(0, offerOrder.length - 4));
  const offers = offerOrder.slice(offset, offset + 4);

  return (
    <section id="offers" className="editorial-offers scroll-mt-5">
      <div className="editorial-offers-layout">
        <div>
          <div className="editorial-offers-heading">
            <div>
              <h2 className="editorial-section-title">
                {txt(lang, "Siz uchun maxsus takliflar", "Специальные предложения для вас", "Special offers for you")}
              </h2>

              <p className="text-[14px] text-[var(--muted)]">
                {txt(lang, "Eng mashhur yo‘nalishlar va eng yaxshi narxlar faqat siz uchun!", "Самые популярные направления и лучшие цены — только для вас!", "The most popular destinations and the best prices, just for you!")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/special-offers"
                className="editorial-text-link"
              >
                {txt(lang, "Barchasini ko‘rish →", "Смотреть все →", "View all →")}
              </Link>

              <button type="button" aria-label={txt(lang, "Oldingi takliflar", "Предыдущие предложения", "Previous offers")} onClick={() => setOfferPage((offerPage - 1 + offerOrder.length) % Math.max(1, offerOrder.length))} className="editorial-arrow">
                <ChevronLeft size={15} />
              </button>

              <button type="button" aria-label={txt(lang, "Keyingi takliflar", "Следующие предложения", "Next offers")} onClick={() => setOfferPage((offerPage + 1) % Math.max(1, offerOrder.length))} className="editorial-arrow">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="editorial-offer-grid">
            <CatalogStatus />
            {offers.map((tour) => (
              <div key={tour.id} className="editorial-offer-item">
                <div className="h-full">
                  <HomeTourCard tour={tour} showBadge />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="editorial-offer-promo relative overflow-hidden bg-cover bg-center"
          style={{
            backgroundImage: `url('${homeImages.flight}')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#121716] via-[#121716]/80 to-transparent" />

          <div className="relative flex h-full flex-col items-start justify-center p-5">
            <h3 className="text-[22px] font-semibold leading-6 text-[#F4F1EC]">
              {txt(lang, "Sayohat endi", "Путешествие теперь", "Travel is now")}
              {" "}
              {txt(lang, "yana yaqinroq!", "ещё ближе!", "even closer!")}
            </h3>

            <p className="mt-3 text-[14px] leading-5 text-[#D4F3F3]">
              {txt(lang, "Orzularingizdagi manzillarga", "К местам вашей мечты", "To the places you dream of")}
              {" "}
              {txt(lang, "biz bilan uching.", "летите вместе с нами.", "fly with us.")}
            </p>

            <Link
              href="/home#destinations"
              className="editorial-button mt-4"
            >
              {txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
