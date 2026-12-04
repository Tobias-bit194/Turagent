"use client";
import { useTours } from "@/context/CatalogContext";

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

const serviceCategories = [
  { name: "Avia turlar", icon: Plane, href: "/trip-builder" },
  { name: "Mehmonxonalar", icon: Hotel, href: "/trip-builder" },
  { name: "Transferlar", icon: CarFront, href: "/trip-builder" },
  { name: "Ekstremal turlar", icon: Mountain, href: "/custom-tour" },
  { name: "Kruizlar", icon: Ship, href: "/custom-tour" },
  { name: "Ekskursiyalar", icon: Palmtree, href: "/trip-builder" },
];

export default function Categories() {
  const lang = useLang();
  const { tours } = useTours();
  const icons = [Plane, Hotel, CarFront, Umbrella, Mountain, Ship, Palmtree];
  const categories = [...new Set(tours.map((tour) => tour.category).filter(Boolean))].slice(0, 7).map((name, index) => ({ name, icon: icons[index] }));
  return (
    <section id="categories" className="editorial-categories scroll-mt-5">
      <div className="editorial-category-grid">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <Link
              key={category.name}
              href={`/destinations?category=${encodeURIComponent(category.name)}`}
              className="editorial-category"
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
          className="editorial-category"
        >
          <TicketPercent size={26} className="text-[var(--accent)]" />

          <span className="text-[13px]">
            {txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}
          </span>
        </Link>

        {serviceCategories.map((category) => {
          const Icon = category.icon;
          return (
            <Link key={category.name} href={category.href} className="editorial-category">
              <Icon size={27} className="text-[var(--accent)]" />
              <span className="text-center text-[12px] text-[var(--secondary)]">
                {phrase(lang, category.name)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
