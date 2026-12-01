"use client";

import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function Hero() {
  const lang = useLang();
  return (
    <section className="relative -mx-[50px] h-[300px] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800')",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#121716] via-[#121716]/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--background)] to-transparent" />

      <div className="relative z-10 mx-auto w-[calc(100%-100px)] pt-5">
        <p className="mb-2 text-[12px] tracking-[6px] text-[#1F7071]">
          — LUXURY TRIP
        </p>

        <h2 className="font-serif text-[49px] leading-[0.95] text-white">
          <span className="text-[#1F7071]">{txt(lang, "Dunyo", "Мир", "The world")}</span> {txt(lang, "sizni", "ждёт", "awaits")}
          <br />
          <span className="ml-16">{txt(lang, "kutmoqda", "вас", "you")}</span>
        </h2>

        <p className="mt-3 text-[17px] leading-6 text-[#D4F3F3]">
          {txt(lang, "Eng yaxshi yo‘nalishlar, eng qulay narxlar", "Лучшие направления и удобные цены", "The best destinations and fair prices")}
          <br />
          {txt(lang, "va unutilmas sayohatlar!", "и незабываемые путешествия!", "and unforgettable journeys!")}
        </p>
      </div>
    </section>
  );
}
