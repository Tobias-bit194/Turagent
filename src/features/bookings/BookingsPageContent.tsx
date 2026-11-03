"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, CalendarCheck, CalendarDays, CheckCircle2, CircleHelp,
  Clock3, Hotel, Plane, Users, X, XCircle,
} from "lucide-react";

import { demoBookings } from "@/data/bookings";
import { getTour, tours } from "@/data/tours";
import type { Booking, BookingStatus } from "@/types/booking";
import type { Tour } from "@/types/tour";

type BookingFilter = "all" | BookingStatus;

const months = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

function formatPrice(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

function statusLabel(status: BookingStatus) {
  if (status === "upcoming") return "Kutilayotgan";
  if (status === "completed") return "Yakunlangan";
  return "Bekor qilingan";
}

const tabs: { value: BookingFilter; label: string; icon: typeof CalendarDays }[] = [
  { value: "all", label: "Barcha bronlar", icon: CalendarDays },
  { value: "upcoming", label: "Kutilayotgan", icon: CalendarCheck },
  { value: "completed", label: "Yakunlangan", icon: CheckCircle2 },
  { value: "cancelled", label: "Bekor qilingan", icon: XCircle },
];

export default function BookingsPageContent() {
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const shownBookings = demoBookings.filter((booking) => filter === "all" || booking.status === filter);
  const upcomingCount = demoBookings.filter((booking) => booking.status === "upcoming").length;
  const completedCount = demoBookings.filter((booking) => booking.status === "completed").length;
  const cancelledCount = demoBookings.filter((booking) => booking.status === "cancelled").length;

  return (
    <main className="pb-10">
      <section className="bookings-hero relative h-[181px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1800')" }} />
        <div className="bookings-hero-shade absolute inset-0" />
        <div className="relative mx-auto flex h-full w-[calc(100%-120px)] items-center justify-between gap-8">
          <div>
            <p className="text-[10px] font-semibold tracking-[6px] text-[#f5c65b]">— LUXURY TRAVEL</p>
            <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#f5c65b]">Mening</span> bronlarim</h1>
            <p className="mt-1 text-[20px] text-[#f3eee3]">Barcha sayohatlaringiz bir joyda</p>
          </div>
          <Link href="/destinations" className="gold-button flex shrink-0 items-center gap-2 rounded-lg px-6 py-3.5 text-[14px] font-semibold text-black">
            <Plane size={17} /> Yo‘nalishlarni ko‘rish
          </Link>
        </div>
      </section>

      <div className="mx-auto mt-5 grid w-[calc(100%-120px)] grid-cols-[minmax(0,2fr)_minmax(360px,1fr)] gap-5">
        <div className="min-w-0">
          <div className="mb-5 flex gap-2.5" role="group" aria-label="Bron holati bo‘yicha filtrlash">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const count = tab.value === "all" ? demoBookings.length : demoBookings.filter((booking) => booking.status === tab.value).length;
              return (
                <button key={tab.value} type="button" onClick={() => setFilter(tab.value)} aria-pressed={filter === tab.value}
                  className={`flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-5 text-[12px] transition-colors ${filter === tab.value ? "gold-button border-[#e8b942] font-semibold text-black shadow-[0_0_0_3px_rgba(245,198,91,0.12)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                  <Icon size={18} className={filter === tab.value ? "text-black" : "text-[var(--accent)]"} />
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <p className="mb-3 text-[11px] text-[var(--muted)]">Bu sahifadagi bronlar, mehmonxonalar va sanalar namuna sifatida ko‘rsatilgan.</p>

          <div className="grid gap-3">
            {shownBookings.length > 0 ? shownBookings.map((booking) => {
              const tour = getTour(booking.tourSlug);
              return tour ? <BookingCard key={booking.id} booking={booking} tour={tour} onDetails={() => setSelectedBooking(booking)} /> : null;
            }) : (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
                <CalendarDays size={30} className="mb-3 text-[var(--accent)]" />
                <h2 className="text-lg font-semibold">Bu bo‘limda bron topilmadi</h2>
                <p className="mt-1 text-sm text-[var(--muted)]">Boshqa holatni tanlang yoki barcha namunaviy bronlarni ko‘ring.</p>
                <button type="button" onClick={() => setFilter("all")} className="mt-4 rounded-lg border border-[var(--line-gold)] px-4 py-2 text-sm text-[var(--accent)] hover:bg-[var(--hover)]">Barcha bronlarga qaytish</button>
              </div>
            )}
          </div>
        </div>

        <aside className="grid content-start gap-3">
          <section className="overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)]">
            <div className="bookings-profile-image relative h-[171px] bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }}>
              <div className="bookings-profile-shade absolute inset-0" />
              <div className="absolute bottom-4 left-5 flex items-end gap-3 text-white">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f5c65b] bg-[#231b11] font-serif text-xl text-[#f5c65b]">LT</div>
                <div><h2 className="text-[17px] font-semibold">Namuna profil</h2><p className="text-[12px] text-[#e9e3d8]">Namuna ma’lumotlar</p></div>
              </div>
            </div>
            <div className="grid grid-cols-4 divide-x divide-[var(--line)] px-3 py-4 text-center">
              <Stat icon={Plane} value={demoBookings.length} label="Jami bronlar" />
              <Stat icon={CalendarDays} value={upcomingCount} label="Kutilayotgan" />
              <Stat icon={CheckCircle2} value={completedCount} label="Yakunlangan" />
              <Stat icon={XCircle} value={cancelledCount} label="Bekor qilingan" />
            </div>
          </section>

          <section className="bookings-promo relative h-[187px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }}>
            <div className="bookings-promo-shade absolute inset-0" />
            <div className="relative flex h-full flex-col items-start justify-center px-6">
              <h2 className="text-[21px] font-semibold text-[var(--accent)]">Yangi sayohatga tayyormisiz?</h2>
              <p className="mt-2 max-w-[285px] text-[14px] leading-5 text-[var(--secondary)]">Dunyoning go‘zal maskanlarini kashf eting.</p>
              <Link href="/destinations" className="gold-button mt-4 inline-flex items-center gap-3 rounded-lg px-5 py-3 text-[13px] font-semibold text-black">Yo‘nalishlarni ko‘rish <ArrowRight size={17} /></Link>
            </div>
          </section>

          <section className="bookings-help relative h-[174px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900')" }}>
            <div className="bookings-help-shade absolute inset-0" />
            <div className="relative flex h-full flex-col justify-center px-6">
              <div className="flex items-center gap-4"><CircleHelp size={35} className="shrink-0 text-[var(--accent)]" /><div><h2 className="text-[17px] font-semibold">Savollaringiz bormi?</h2><p className="mt-1 text-[12px] text-[var(--secondary)]">Tur tafsilotlarini yo‘nalish sahifasida ko‘ring.</p></div></div>
              <Link href="/destinations" className="gold-button mt-4 inline-flex w-fit items-center gap-3 rounded-lg px-5 py-2.5 text-[12px] font-semibold text-black">Turlarni ko‘rish <ArrowRight size={16} /></Link>
            </div>
          </section>
        </aside>
      </div>

      {selectedBooking && getTour(selectedBooking.tourSlug) && (
        <BookingDetails booking={selectedBooking} tour={getTour(selectedBooking.tourSlug)!} onClose={() => setSelectedBooking(null)} />
      )}
    </main>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Plane; value: number; label: string }) {
  return <div className="flex min-w-0 flex-col items-center gap-1 px-1"><Icon size={21} className="text-[var(--accent)]" /><strong className="text-[19px]">{value}</strong><span className="text-[10px] text-[var(--muted)]">{label}</span></div>;
}

function BookingCard({ booking, tour, onDetails }: { booking: Booking; tour: Tour; onDetails: () => void }) {
  return (
    <article className="group grid min-h-[198px] grid-cols-[32%_minmax(0,1fr)_212px] gap-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2.5 transition-colors hover:border-[var(--line-gold)]">
      <div className="relative min-h-[176px] overflow-hidden rounded-lg">
        <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url('${tour.image}')` }} />
        <span className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${booking.status === "upcoming" ? "bg-[#f5c65b] text-black" : booking.status === "completed" ? "bg-[#b4232f] text-white" : "bg-[#e7e9eb] text-black"}`}>
          {booking.status === "upcoming" ? <Plane size={14} /> : <CheckCircle2 size={14} />}{booking.status === "upcoming" ? "Yaqin orada" : statusLabel(booking.status)}
        </span>
      </div>
      <div className="flex min-w-0 flex-col justify-center py-2">
        <h2 className="text-[25px] font-semibold leading-tight">{tour.name}</h2>
        <p className="mt-1.5 flex items-center gap-2 text-[13px] text-[var(--secondary)]"><span className="text-xl leading-none">{tour.flag}</span>{tour.country}</p>
        <div className="mt-4 grid gap-1.5 text-[13px] text-[var(--secondary)]">
          <p className="flex items-center gap-2"><CalendarDays size={16} className="shrink-0 text-[var(--accent)]" />{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</p>
          <p className="flex items-center gap-2"><Users size={16} className="shrink-0 text-[var(--accent)]" />{booking.travelers} kishi <Clock3 size={15} className="ml-3 shrink-0 text-[var(--accent)]" />{tour.duration}</p>
          <p className="flex items-start gap-2"><Hotel size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>{booking.hotel}<span className="block text-[11px]">{booking.mealPlan}</span></span></p>
        </div>
      </div>
      <div className="flex flex-col justify-center border-l border-[var(--line)] px-4">
        <span className={`w-fit rounded-md px-3 py-1.5 text-[12px] font-semibold ${booking.status === "upcoming" ? "bg-[#167846] text-white" : booking.status === "completed" ? "bg-[#b4232f] text-white" : "bg-[var(--surface-highlight)] text-[var(--secondary)]"}`}>{statusLabel(booking.status)}</span>
        <strong className="mt-3 text-[27px] leading-none">{formatPrice(tour.price * booking.travelers)}</strong>
        <span className="mt-1 text-[10px] text-[var(--muted)]">{booking.travelers} kishi uchun namuna narx</span>
        <button type="button" onClick={onDetails} className="gold-button mt-3 flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-[13px] font-semibold text-black">Batafsil ko‘rish <ArrowRight size={17} /></button>
      </div>
    </article>
  );
}

function BookingDetails({ booking, tour, onClose }: { booking: Booking; tour: Tour; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="booking-detail-title" className="w-full max-w-[600px] overflow-hidden rounded-2xl border border-[var(--line-gold)] bg-[var(--surface-raised)] shadow-2xl">
        <div className="relative h-[165px] bg-cover bg-center" style={{ backgroundImage: `url('${tour.image}')` }}><div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" /><h2 id="booking-detail-title" className="absolute bottom-4 left-6 font-serif text-[34px] text-white">{tour.name} · bron tafsilotlari</h2><button type="button" aria-label="Oynani yopish" onClick={onClose} className="absolute right-4 top-4 rounded-full bg-black/70 p-2 text-white hover:bg-black"><X size={18} /></button></div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 p-6 text-[13px]">
          <Detail label="Bron raqami" value={booking.id} />
          <Detail label="Holati" value={statusLabel(booking.status)} />
          <Detail label="Rasmiylashtirilgan sana" value={formatDate(booking.bookedAt)} />
          <Detail label="Sayohat sanalari" value={`${formatDate(booking.startDate)} – ${formatDate(booking.endDate)}`} />
          <Detail label="Sayohatchilar" value={`${booking.travelers} kishi`} />
          <Detail label="Davomiyligi" value={tour.duration} />
          <Detail label="Mehmonxona (namuna)" value={booking.hotel} />
          <Detail label="Ovqatlanish (namuna)" value={booking.mealPlan} />
          <Detail label="Hisoblangan namuna narx" value={formatPrice(tour.price * booking.travelers)} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] px-6 py-4"><p className="max-w-[300px] text-[11px] text-[var(--muted)]">Bu ma’lumotlar namuna. Haqiqiy bron yoki to‘lov amalga oshirilmagan.</p><Link href={`/${tour.slug}`} className="gold-button flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-semibold text-black">Tur sahifasi <ArrowRight size={15} /></Link></div>
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[11px] text-[var(--muted)]">{label}</p><p className="mt-1 font-semibold">{value}</p></div>;
}
