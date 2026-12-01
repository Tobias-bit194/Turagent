"use client";

import Link from "next/link";

import {
  Plane,
  Hotel,
  CarFront,
  Umbrella,
  Mountain,
  Ship,
  Palmtree,
  TicketPercent,
} from "lucide-react";

import { useLang } from "@/context/LanguageContext";
import { phrase } from "@/i18n/content";
import { txt } from "@/i18n/text";

const categories = [
  { name: "Avia turlar", icon: Plane },
  { name: "Mehmonxonalar", icon: Hotel },
  { name: "Transferlar", icon: CarFront },
  { name: "Dam olish turlari", icon: Umbrella },
  { name: "Ekstremal turlar", icon: Mountain },
  { name: "Kruizlar", icon: Ship },
  { name: "Ekskursiyalar", icon: Palmtree },
];

export default function Categories() {
  const lang = useLang();
  return (
    <section id="categories" className="mb-6 scroll-mt-5">
      <div className="grid grid-cols-[repeat(7,1fr)_2fr] gap-3">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <Link
              key={category.name}
              href={`/destinations?category=${encodeURIComponent(category.name)}`}
              className="flex h-[74px] flex-col items-center justify-center gap-2 rounded-lg border border-[var(--line-soft)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]"
            >
              <Icon size={27} className="text-[var(--accent)]" />

              <span className="text-center text-[12px] text-[var(--secondary)]">
                {phrase(lang, category.name)}
              </span>
            </Link>
          );
        })}

        <Link
          href="/special-offers"
          className="flex h-[74px] items-center justify-center gap-3 rounded-lg border border-[var(--line-soft)] bg-[var(--surface)] hover:border-[var(--accent)]"
        >
          <TicketPercent size={26} className="text-[var(--accent)]" />

          <span className="text-[13px]">
            {txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}
          </span>
        </Link>
      </div>
    </section>
  );
}
