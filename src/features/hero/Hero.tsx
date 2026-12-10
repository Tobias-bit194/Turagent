"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { homeImages } from "@/data/home-images";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import type { PageCopy } from "@/services/api/pageCopy";

export default function Hero({ copy }: { copy: PageCopy }) {
  const lang = useLang();
  return (
    <section className="editorial-hero">
      <div className="editorial-hero-photo" aria-hidden="true">
        <Image src={homeImages.hero} alt="" fill loading="lazy" sizes="100vw" className="object-cover" />
      </div>
      <div className="editorial-hero-shade" aria-hidden="true" />
      <div className="editorial-hero-copy">
        <p className="editorial-eyebrow">— LUXURY TRIP</p>
        <h1>{copy.hero || <>{txt(lang, "Dunyo bo‘ylab", "По всему миру", "Across the world")}<br /><em>{txt(lang, "unutilmas sayohatlar", "незабываемые путешествия", "unforgettable journeys")}</em></>}</h1>
        <p className="editorial-hero-description">{copy.description || txt(lang, "Eng yaxshi yo‘nalishlar, eng qulay narxlar va unutilmas sayohatlar!", "Лучшие направления, удобные цены и незабываемые путешествия!", "Discover beautiful destinations, fair prices and unforgettable journeys.")}</p>
        <Link href="/destinations" className="editorial-button">{copy.buttonText || txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "Explore destinations")}<ArrowRight size={18} /></Link>
      </div>
    </section>
  );
}
