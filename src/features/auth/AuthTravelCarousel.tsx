"use client";

import { useLayoutEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { homeTourImages } from "@/data/home-images";
import { tours } from "@/data/tours";
import BrandLogo from "@/features/header/BrandLogo";
import { tourImage } from "@/features/layout/travelPresentation";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";

export default function AuthTravelCarousel({ paused }: { paused: boolean }) {
  const [slide, setSlide] = useState({ active: 0, previous: -1 });
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const lang = useLang();
  const localizedTours = tours.map((tour) => localizeTour(tour, lang));
  const activeTour = localizedTours[slide.active];

  useLayoutEffect(() => {
    if (paused || tours.length < 2) return;
    const timer = window.setInterval(() => {
      setSlide(({ active }) => ({ active: (active + 1) % tours.length, previous: active }));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  function moveSlide(direction: number) {
    setSlide(({ active }) => ({
      active: (active + direction + tours.length) % tours.length,
      previous: active,
    }));
  }

  return (
    <section
      className="auth-carousel"
      aria-label={txt(lang, "Sayohat yo‘nalishlari", "Направления путешествий", "Travel destinations")}
      aria-roledescription={txt(lang, "karusel", "карусель", "carousel")}
    >
      {localizedTours.map((tour, index) => {
        const image = tourImage(tour);
        const focalY = homeTourImages[tour.slug]?.position.split(" ")[1] ?? "50%";
        return (
          <div
            key={tour.id}
            className="auth-carousel-slide"
            data-active={index === slide.active}
            data-previous={index === slide.previous}
            aria-hidden="true"
          >
            {image && !failedImages.includes(tour.slug) ? (
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                priority={index === 0}
                sizes="(max-width: 900px) 100vw, 60vw"
                style={{ objectPosition: "var(--auth-photo-x) " + focalY }}
                onError={() => setFailedImages((images) => images.includes(tour.slug) ? images : [...images, tour.slug])}
              />
            ) : (
              <div className="auth-photo-fallback"><MapPin size={54} strokeWidth={1} /></div>
            )}
          </div>
        );
      })}
      <div className="auth-carousel-shade" aria-hidden="true" />
      <div className="auth-photo-logo">
        <BrandLogo onPhoto homeLabel={txt(lang, "Luxury Trip — bosh sahifa", "Luxury Trip — главная", "Luxury Trip — home")} />
      </div>
      <div className="auth-photo-copy" key={activeTour.id}>
        <p className="auth-photo-country"><MapPin size={15} aria-hidden="true" /> {activeTour.country}</p>
        <h2>{activeTour.name}</h2>
        <p className="auth-photo-description">{activeTour.description}</p>
        {(!tourImage(activeTour) || failedImages.includes(activeTour.slug)) && (
          <span className="sr-only">{txt(lang, "Surat mavjud emas", "Изображение недоступно", "Image unavailable")}</span>
        )}
      </div>
      {tours.length > 1 && (
        <div className="auth-carousel-controls">
          <div className="auth-carousel-dots" role="group" aria-label={txt(lang, "Slaydni tanlash", "Выбор слайда", "Choose a slide")}>
            {localizedTours.map((tour, index) => (
              <button
                key={tour.id}
                type="button"
                aria-label={txt(lang, tour.name + " slaydini ko‘rsatish", "Показать слайд: " + tour.name, "Show the " + tour.name + " slide")}
                aria-current={index === slide.active ? "true" : undefined}
                onClick={() => setSlide((current) => index === current.active ? current : { active: index, previous: current.active })}
              />
            ))}
          </div>
          <div className="auth-carousel-arrows">
            <button type="button" aria-label={txt(lang, "Oldingi slayd", "Предыдущий слайд", "Previous slide")} onClick={() => moveSlide(-1)}>
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button type="button" aria-label={txt(lang, "Keyingi slayd", "Следующий слайд", "Next slide")} onClick={() => moveSlide(1)}>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
