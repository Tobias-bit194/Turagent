"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { tours } from "@/data/tours";
import TourCard from "@/features/destinations/TourCard";

export default function SpecialOffers() {
  const [offerPage, setOfferPage] = useState(0);
  const offerOrder = [tours[0], tours[5], tours[6], tours[7], tours[1], tours[2], tours[3], tours[4]];
  const offers = [...offerOrder, ...offerOrder].slice(offerPage, offerPage + 4);

  return (
    <section id="offers" className="pb-8 scroll-mt-5">
      <div className="grid grid-cols-[1fr_300px] gap-4">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[19px] font-semibold">
                Siz uchun maxsus takliflar
              </h2>

              <p className="text-[12px] text-[var(--muted)]">
                Eng mashhur yo‘nalishlar va eng yaxshi narxlar faqat siz uchun!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/special-offers"
                className="rounded-md border border-[var(--line-gold)] px-3 py-2 text-[11px] text-[var(--accent)]"
              >
                Barchasini ko‘rish →
              </Link>

              <button type="button" aria-label="Oldingi takliflar" onClick={() => setOfferPage((offerPage - 1 + offerOrder.length) % offerOrder.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)]">
                <ChevronLeft size={15} />
              </button>

              <button type="button" aria-label="Keyingi takliflar" onClick={() => setOfferPage((offerPage + 1) % offerOrder.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--accent)]">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {offers.map((tour) => (
              <div key={tour.id} className="h-[164px]">
                <div className="h-full [&>a]:h-full">
                  <TourCard tour={tour} showBadge />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="relative h-[213px] overflow-hidden rounded-xl border border-[#775626] bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />

          <div className="relative flex h-full flex-col items-start justify-center p-5">
            <h3 className="text-[20px] font-semibold leading-6 text-[#f5c65b]">
              Sayohat endi
              <br />
              yana yaqinroq!
            </h3>

            <p className="mt-3 text-[12px] leading-5 text-[#d1d4dd]">
              Orzularingizdagi manzillarga
              <br />
              biz bilan uching.
            </p>

            <Link
              href="/home#destinations"
              className="gold-button mt-4 flex items-center gap-2 rounded-lg px-4 py-2 text-[11px] font-semibold text-black"
            >
              Yo‘nalishlarni ko‘rish
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
