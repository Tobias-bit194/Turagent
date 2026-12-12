"use client";
import { useTours } from "@/context/CatalogContext";

import Link from "next/link";

import {
  Building2,
  Landmark,
  TreePalm,
  Plane,
  Hotel,
  CarFront,
  Mountain,
  Ship,
  Map as MapIcon,
  Tag,
  TicketPercent,
} from "lucide-react";

import { useLang } from "@/context/LanguageContext";
import { phrase } from "@/i18n/content";
import { txt } from "@/i18n/text";

const tourCategoryIcons = new Map([
  ["shahar-sayohati", Building2],
  ["shahar", Building2],
  ["madaniy-sayohat", Landmark],
  ["madaniyat", Landmark],
  ["dam-olish", TreePalm],
  ["plyaj", TreePalm],
]);

export function tourCategoryIcon(name: string) {
  return tourCategoryIcons.get(name.trim().toLowerCase().replace(/\s+/g, "-")) ?? Tag;
}

export const serviceCategories = [
  { id: "flights", name: "Avia turlar", icon: Plane, href: "/trip-builder" },
  { id: "hotels", name: "Mehmonxonalar", icon: Hotel, href: "/trip-builder" },
  { id: "transfers", name: "Transferlar", icon: CarFront, href: "/trip-builder" },
  { id: "adventure", name: "Ekstremal turlar", icon: Mountain, href: "/custom-tour" },
  { id: "cruises", name: "Kruizlar", icon: Ship, href: "/custom-tour" },
  { id: "excursions", name: "Ekskursiyalar", icon: MapIcon, href: "/trip-builder" },
];

export default function Categories() {
  const lang = useLang();
  const { tours } = useTours();
  const categories = [...new Set(tours.map((tour) => tour.category).filter((name) => name.trim()))];

  return (
    <section id="categories" className="editorial-categories scroll-mt-5">
      <div className="editorial-category-grid">
        {categories.map((name) => {
          const Icon = tourCategoryIcon(name);

          return (
            <Link
              key={`tour:${name}`}
              href={`/destinations?category=${encodeURIComponent(name)}`}
              className="editorial-category"
            >
              <Icon size={27} className="text-[var(--accent)]" />

              <span className="text-center text-[12px] text-[var(--secondary)]">
                {phrase(lang, name)}
              </span>
            </Link>
          );
        })}

        <Link
          href="/special-offers"
          className="editorial-category"
        >
          <TicketPercent size={27} className="text-[var(--accent)]" />

          <span className="text-[13px]">
            {txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}
          </span>
        </Link>

        {serviceCategories.map((category) => {
          const Icon = category.icon;
          return (
            <Link key={category.id} href={category.href} className="editorial-category">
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
