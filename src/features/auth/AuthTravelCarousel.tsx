"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";

import { tours } from "@/data/tours";

export default function AuthTravelCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<number[]>([]);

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
      aria-label="Sayohat yo‘nalishlari"
      aria-roledescription="karusel"
      className="relative min-h-screen overflow-hidden bg-[#19150f] text-white"
    >
      {tours.map((tour, index) => {
        const active = index === activeIndex;
        const hasImage = Boolean(tour.image) && !failedImages.includes(tour.id);

        return (
          <div
            key={tour.id}
            aria-hidden={!active}
            className={`auth-carousel-slide absolute inset-0 transition-opacity duration-700 ease-in-out ${active ? "opacity-100" : "opacity-0"}`}
          >
            {hasImage ? (
              <Image
                src={tour.image}
                alt=""
                fill
                unoptimized
                priority={index === 0}
                sizes="50vw"
                className="object-cover"
                onError={() =>
                  setFailedImages((images) =>
                    images.includes(tour.id) ? images : [...images, tour.id],
                  )
                }
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_55%_35%,#594222,#17130f_70%)] text-[#f5c65b]">
                <MapPin size={72} strokeWidth={1} aria-hidden="true" />
                <span className="sr-only">Surat mavjud emas</span>
              </div>
            )}
            <div className="auth-carousel-shade absolute inset-0" />
            <div className="absolute inset-x-0 bottom-[130px] z-10 px-[70px]">
              <p className="mb-5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#f5c65b]">
                <MapPin size={15} aria-hidden="true" /> {tour.country}
              </p>
              <h2 className="font-serif text-[clamp(54px,5.3vw,90px)] leading-[1.04] tracking-[-0.035em]">
                {tour.name}
              </h2>
              <div className="my-7 h-px w-[68px] bg-[#f5c65b]" />
              <p className="max-w-[540px] text-[15px] leading-7 text-white/90">
                {tour.description}
              </p>
            </div>
          </div>
        );
      })}

      {tours.length > 1 && (
        <div className="absolute inset-x-0 bottom-[54px] z-20 flex items-center justify-between px-[70px]">
          <div className="flex items-center gap-2.5" aria-label="Slaydni tanlash">
            {tours.map((tour, index) => (
              <button
                key={tour.id}
                type="button"
                aria-label={`${tour.name} slaydini ko‘rsatish`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? "w-10 bg-[#f5c65b]" : "w-1.5 bg-white/55 hover:bg-white"}`}
              />
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Oldingi slayd"
              onClick={() => moveSlide(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/65 bg-black/20 text-white transition-colors hover:border-[#f5c65b] hover:text-[#f5c65b]"
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Keyingi slayd"
              onClick={() => moveSlide(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/65 bg-black/20 text-white transition-colors hover:border-[#f5c65b] hover:text-[#f5c65b]"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
