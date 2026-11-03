"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Images, Info, MapPin, Tag, Ticket } from "lucide-react";

import FavoriteButton from "@/features/favorites/FavoriteButton";
import Header from "@/features/header/Header";
import type { Tour } from "@/types/tour";

type Tab = "overview" | "gallery" | "price";

const tabs: { id: Tab; label: string; icon: typeof Info }[] = [
  { id: "overview", label: "Umumiy ma’lumot", icon: Info },
  { id: "gallery", label: "Galereya", icon: Images },
  { id: "price", label: "Narxlar", icon: Ticket },
];

function TourGallery({ tour, large = false }: { tour: Tour; large?: boolean }) {
  const images = [tour.image, ...(tour.galleryImages ?? [])];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section aria-label={`${tour.name} rasmlari`}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-[23px] font-semibold"><Images size={24} className="text-[var(--accent)]" /> Galereya</h2>
        <span className="rounded-md border border-[var(--line-gold)] px-3 py-1.5 text-[12px] text-[var(--secondary)]">{images.length} ta rasm</span>
      </div>
      <div className={`relative overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] ${large ? "h-[390px]" : "h-[225px]"}`}>
        <Image src={images[activeIndex]} alt={`${tour.name} manzarasi, ${activeIndex + 1}-rasm`} fill unoptimized sizes="(max-width: 1400px) 65vw, 1000px" className="object-cover" />
      </div>
      {images.length > 1 && <div className="mt-3 flex gap-3" aria-label="Rasmni tanlash">
        {images.map((image, index) => <button
          type="button" key={`${image}-${index}`} onClick={() => setActiveIndex(index)}
          aria-label={`${index + 1}-rasmni ko‘rsatish`} aria-pressed={activeIndex === index}
          className={`relative h-[80px] w-[125px] overflow-hidden rounded-lg border-2 transition-colors ${activeIndex === index ? "border-[var(--accent)]" : "border-[var(--line)] hover:border-[var(--line-gold)]"}`}
        ><Image src={image} alt="" fill unoptimized sizes="125px" className="object-cover" /></button>)}
      </div>}
    </section>
  );
}

function TourInformation({ tour }: { tour: Tour }) {
  const details = [
    { label: "Davomiyligi", value: tour.duration, icon: CalendarDays },
    { label: "Yo‘nalish", value: tour.country, icon: MapPin },
    { label: "Tur turi", value: tour.category, icon: Tag },
  ];

  return <section className="mt-6" aria-labelledby="about-tour">
    <h2 id="about-tour" className="flex items-center gap-3 text-[23px] font-semibold"><Info size={24} className="text-[var(--accent)]" /> Sayohat haqida</h2>
    <p className="mt-3 max-w-[880px] text-[16px] leading-7 text-[var(--secondary)]">{tour.description}</p>
    <div className="mt-5 grid grid-cols-3 gap-3">{details.map(({ label, value, icon: Icon }) =>
      <div key={label} className="flex min-h-[92px] items-center gap-4 rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] px-5">
        <Icon size={28} className="shrink-0 text-[var(--accent)]" />
        <div><p className="text-[12px] text-[var(--muted)]">{label}</p><p className="mt-1 text-[15px] font-semibold">{value}</p></div>
      </div>)}</div>
  </section>;
}

function TourBookingCard({ tour }: { tour: Tour }) {
  return <aside aria-label="Tur narxi va bron qilish" className="h-fit rounded-xl border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-6 shadow-xl shadow-black/5">
    <div className="flex items-end gap-2 border-b border-[var(--line)] pb-5">
      <strong className="text-[39px] leading-none text-[var(--accent)]">${tour.price.toLocaleString("en-US")}</strong>
      <span className="pb-1 text-[14px] text-[var(--secondary)]">/ kishi</span>
    </div>
    <dl className="text-[14px]">
      <div className="flex items-center justify-between gap-5 border-b border-[var(--line-soft)] py-4"><dt className="text-[var(--muted)]">Davomiyligi</dt><dd className="font-medium">{tour.duration}</dd></div>
      <div className="flex items-center justify-between gap-5 border-b border-[var(--line-soft)] py-4"><dt className="text-[var(--muted)]">Yo‘nalish</dt><dd className="text-right font-medium">{tour.name}, {tour.country}</dd></div>
      <div className="flex items-center justify-between gap-5 py-4"><dt className="text-[var(--muted)]">Tur turi</dt><dd className="font-medium">{tour.category}</dd></div>
    </dl>
    <Link href={`/booking?tour=${encodeURIComponent(tour.slug)}`} className="gold-button mt-3 flex h-[50px] w-full items-center justify-center gap-3 rounded-lg font-semibold text-black">Bron qilish <ArrowRight size={19} /></Link>
    <p className="mt-4 text-center text-[12px] leading-5 text-[var(--muted)]">Demo jarayon: haqiqiy bron va to‘lov yaratilmaydi.</p>
  </aside>;
}

export default function TourDetail({ tour }: { tour: Tour }) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  return <>
    <Header />
    <main className="pb-16">
      <section className="relative h-[288px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <Image src={tour.image} alt={`${tour.name} manzarasi`} fill unoptimized priority sizes="100vw" className="object-cover object-center" />
        <div className="tour-detail-hero-shade absolute inset-0" />
        <div className="relative mx-auto h-full w-[calc(100%-100px)]">
          <div className="pt-6">
            <Link href="/destinations" className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#f5c65b] hover:underline"><ArrowLeft size={18} /> Yo‘nalishlarga qaytish</Link>
            <span className="mx-3 text-white/65">›</span><span className="text-[14px] text-white/85">{tour.country}</span>
            <span className="mx-3 text-white/65">›</span><span className="text-[14px] text-white/85">{tour.name}</span>
          </div>
          <h1 className="mt-4 font-serif text-[65px] leading-none text-[#f5c65b]">{tour.name}</h1>
          <p className="mt-3 flex items-center gap-3 text-[21px]">{tour.flag} <span>{tour.country}</span></p>
          <p className="mt-5 flex items-center gap-2 text-[15px] text-white/90"><MapPin size={18} className="text-[#f5c65b]" /> {tour.name}, {tour.country}</p>
          <p className="mt-3 max-w-[690px] text-[16px] leading-6 text-white/90">{tour.description}</p>
          <FavoriteButton slug={tour.slug} name={tour.name} iconSize={22} className="absolute right-0 top-6 h-12 w-12" />
        </div>
      </section>
      <div className="mx-auto grid w-[calc(100%-100px)] grid-cols-[minmax(0,1fr)_440px] items-start gap-7 pt-6">
        <div className="min-w-0">
          <div role="tablist" aria-label="Tur ma’lumotlari" className="flex gap-2 border-b border-[var(--line)] pb-3">
            {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" id={`tour-tab-${id}`}
              aria-selected={activeTab === id} aria-controls="tour-panel" onClick={() => setActiveTab(id)}
              className={`flex h-[48px] items-center justify-center gap-2 rounded-lg border px-5 text-[14px] font-medium transition-colors ${activeTab === id ? "gold-button border-[var(--line-gold)] text-black" : "border-[var(--line)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--line-gold)]"}`}>
              <Icon size={18} /> {label}
            </button>)}
          </div>
          <div className="pt-5" role="tabpanel" id="tour-panel" aria-labelledby={`tour-tab-${activeTab}`}>
            {activeTab === "overview" && <><TourGallery tour={tour} /><TourInformation tour={tour} /></>}
            {activeTab === "gallery" && <TourGallery tour={tour} large />}
            {activeTab === "price" && <section className="rounded-xl border border-[var(--line)] bg-[var(--surface-detail)] p-7"><h2 className="text-[23px] font-semibold">Tur narxi</h2><p className="mt-4 text-[32px] font-bold text-[var(--accent)]">${tour.price.toLocaleString("en-US")} <span className="text-[15px] font-normal text-[var(--secondary)]">/ kishi</span></p><p className="mt-3 text-[14px] leading-6 text-[var(--secondary)]">Tur tarkibidagi xizmatlar va mavjud sanalar haqida ma’lumot berilmagan. Afzal sanani bron qilish sahifasida kiritishingiz mumkin.</p></section>}
          </div>
        </div>
        <TourBookingCard tour={tour} />
      </div>
    </main>
  </>;
}
