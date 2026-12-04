"use client";

import { tourImage } from "@/features/layout/travelPresentation";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";

import { tours } from "@/data/tours";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";

export default function AuthTravelCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const lang = useLang();

  useEffect(() => {
    if (tours.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % tours.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  function moveSlide(direction: number) {
    setActiveIndex((index) => (index + direction + tours.length) % tours.length);
  }

  return (
    <section
      aria-label={txt(lang, "Sayohat yo‘nalishlari", "Направления путешествий", "Travel destinations")}
      aria-roledescription="karusel"
      className="cp-auth-carousel relative min-h-screen overflow-hidden bg-[#121716] text-[#F3F0E8]"
    >
      {tours.map((source, index) => {
        const tour = localizeTour(source, lang);
        const active = index === activeIndex;
        const hasImage = Boolean(tour.image) && !failedImages.includes(tour.slug);

        return (
          <div
            key={tour.id}
            aria-hidden={!active}
            className={`auth-carousel-slide absolute inset-0 transition-opacity duration-700 ease-in-out ${active ? "opacity-100" : "opacity-0"}`}
          >
            {hasImage ? (
              <Image
                src={tourImage(tour)}
                alt=""
                fill
                unoptimized
                priority={index === 0}
                sizes="50vw"
                className="object-cover"
                onError={() =>
                  setFailedImages((images) =>
                    images.includes(tour.slug) ? images : [...images, tour.slug],
                  )
                }
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_55%_35%,#1FA3A3,#121716_70%)] text-[#5EC7C2]">
                <MapPin size={72} strokeWidth={1} aria-hidden="true" />
                <span className="sr-only">{txt(lang, "Surat mavjud emas", "Изображение недоступно", "Image unavailable")}</span>
              </div>
            )}
            <div className="auth-carousel-shade absolute inset-0" />
            <div className="absolute inset-x-0 bottom-[130px] z-10 px-[70px]">
              <p className="mb-5 flex items-center gap-2 text-[14px] font-semibold uppercase tracking-[0.24em] text-[#5EC7C2]">
                <MapPin size={15} aria-hidden="true" /> {tour.country}
              </p>
              <h2 className="font-serif text-[clamp(54px,5.3vw,90px)] leading-[1.04] tracking-[-0.035em]">
                {tour.name}
              </h2>
              <div className="my-7 h-px w-[68px] bg-[#31403D]" />
              <p className="max-w-[540px] text-[17px] leading-7 text-white/90">
                {tour.description}
              </p>
            </div>
          </div>
        );
      })}

      {tours.length > 1 && (
        <div className="absolute inset-x-0 bottom-[54px] z-20 flex items-center justify-between px-[70px]">
          <div className="flex items-center gap-2.5" aria-label={txt(lang, "Slaydni tanlash", "Выбор слайда", "Choose a slide")}>
            {tours.map((tour, index) => (
              <button
                key={tour.id}
                type="button"
                aria-label={txt(lang, `${localizeTour(tour, lang).name} slaydini ko‘rsatish`, `Показать слайд: ${localizeTour(tour, lang).name}`, `Show the ${localizeTour(tour, lang).name} slide`)}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
                className={`cp-action ${`h-1.5 rounded-full transition-[width,background-color] duration-200 ${index === activeIndex ? "w-10 bg-[#28B8B5]" : "w-1.5 bg-white/55 hover:bg-white"}`}`}
              />
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label={txt(lang, "Oldingi slayd", "Предыдущий слайд", "Previous slide")}
              onClick={() => moveSlide(-1)}
              className="cp-action flex h-11 w-11 items-center justify-center rounded-full border border-white/65 bg-black/20 text-white transition-colors hover:border-[#5EC7C2] hover:text-[#5EC7C2]"
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={txt(lang, "Keyingi slayd", "Следующий слайд", "Next slide")}
              onClick={() => moveSlide(1)}
              className="cp-action flex h-11 w-11 items-center justify-center rounded-full border border-white/65 bg-black/20 text-white transition-colors hover:border-[#5EC7C2] hover:text-[#5EC7C2]"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
