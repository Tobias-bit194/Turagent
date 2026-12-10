"use client";

import { imageBackground } from "@/features/catalog/image-source";

import { tourImage } from "@/features/layout/travelPresentation";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, CalendarCheck, CalendarDays, CheckCircle2, CircleHelp,
  Clock3, Hotel, Plane, Users, X, XCircle,
} from "lucide-react";

import { useAccountBookings } from "./useAccountBookings";
import TripDetails from "@/features/trip-builder/TripDetails";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { peopleCount, txt, type Lang } from "@/i18n/text";
import type { Booking, BookingStatus } from "@/types/booking";
import type { Tour } from "@/types/tour";

type BookingFilter = "all" | "pending" | BookingStatus;

const months: Record<Lang, string[]> = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

function formatDate(value: string, lang: Lang) {
  const [year, month, day] = value.split("-").map(Number);
  return `${day} ${months[lang][month - 1]} ${year}`;
}

function formatPrice(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

function statusLabel(status: BookingStatus | "pending", lang: Lang) {
  if (status === "pending") return txt(lang, "Ko‘rib chiqilishi kutilmoqda", "Ожидает рассмотрения", "Awaiting review");
  if (status === "upcoming") return txt(lang, "Kutilayotgan", "Ожидается", "Upcoming");
  if (status === "completed") return txt(lang, "Yakunlangan", "Завершено", "Completed");
  return txt(lang, "Bekor qilingan", "Отменено", "Cancelled");
}

function tabLabel(value: BookingFilter, lang: Lang) {
  if (value === "all") return txt(lang, "Barcha bronlar", "Все брони", "All bookings");
  return statusLabel(value, lang);
}

const tabs: { value: BookingFilter; icon: typeof CalendarDays }[] = [
  { value: "all", icon: CalendarDays },
  { value: "pending", icon: Clock3 },
  { value: "upcoming", icon: CalendarCheck },
  { value: "completed", icon: CheckCircle2 },
  { value: "cancelled", icon: XCircle },
];

export default function BookingsPageContent({ bookingId }: { bookingId: string | null }) {
  const { getTour, loading } = useTours();
  const bookings = useAccountBookings();
  const records = bookings.data;
  const lang = useLang();
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [selectedId, setSelectedId] = useState(bookingId);
  const selectedBooking = selectedId ? records.find((booking) => booking.id === selectedId) : undefined;
  const bookingTour = selectedBooking && (selectedBooking.tour ?? getTour(selectedBooking.tourSlug));
  const shownBookings = records.filter((booking) => filter === "all" || booking.status === filter);
  const upcomingCount = records.filter((booking) => booking.status === "upcoming").length;
  const completedCount = records.filter((booking) => booking.status === "completed").length;
  const cancelledCount = records.filter((booking) => booking.status === "cancelled").length;

  return (
    <main className="cp-main pb-10">
      <section className="cp-hero bookings-hero relative h-[181px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/home/flight.webp')" }} />
        <div className="bookings-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto flex h-full w-[calc(100%-120px)] items-center justify-between gap-8">
          <div>
            <p className="text-[12px] font-semibold tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
            <h1 className="mt-1 font-serif text-[67px] leading-none"><span className="text-[#1F7071]">{txt(lang, "Mening", "Мои", "My")}</span> {txt(lang, "bronlarim", "брони", "bookings")}</h1>
            <p className="mt-1 text-[22px] text-[#FFFFFF]">{txt(lang, "Barcha sayohatlaringiz bir joyda", "Все ваши поездки в одном месте", "All your trips in one place")}</p>
          </div>
          <Link href="/destinations" className="gold-button flex shrink-0 items-center gap-2 rounded-lg px-6 py-3.5 text-[16px] font-semibold text-black">
            <Plane size={17} /> {txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")}
          </Link>
        </div>
      </section>

      <div className="cp-wrap mx-auto mt-5 grid w-[calc(100%-120px)] grid-cols-[minmax(0,2fr)_minmax(360px,1fr)] cp-bookings-layout gap-5">
        <div className="min-w-0">
          <div className="cp-booking-filters mb-5 flex gap-2.5" role="group" aria-label={txt(lang, "Bron holati bo‘yicha filtrlash", "Фильтр по статусу брони", "Filter bookings by status")}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const count = tab.value === "all" ? records.length : records.filter((booking) => booking.status === tab.value).length;
              return (
                <button key={tab.value} type="button" onClick={() => setFilter(tab.value)} aria-pressed={filter === tab.value}
                  data-filter={tab.value} className="cp-action flex items-center justify-center gap-2">
                  <Icon size={18} className="text-[var(--accent)]" aria-hidden="true" />
                  <span className="cp-booking-filter-copy">
                    <span className="cp-booking-filter-label">{tabLabel(tab.value, lang)}</span>{" "}
                    <span className="cp-booking-filter-count">({count})</span>
                  </span>
                </button>
              );
            })}
          </div>


          <div className="grid gap-3">
            {bookings.error && <button type="button" onClick={bookings.reload}>{txt(lang, "Qayta urinish", "Повторить загрузку", "Retry loading bookings")}</button>}
            {filter !== "pending" && <CatalogStatus layout="rows" />}
            {shownBookings.length > 0 ? shownBookings.map((booking) => {
              const source = booking.tour ?? getTour(booking.tourSlug);
              const tour = source ? localizeTour(source, lang) : undefined;
              return !loading ? <BookingCard key={booking.id} booking={booking} tour={tour} lang={lang} onDetails={() => setSelectedId(booking.id)} /> : null;
            }) : bookings.loading ? null : (
              <div className="cp-panel flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-center">
                <CalendarDays size={30} className="mb-3 text-[var(--accent)]" />
                <h2 className="text-lg font-semibold">{txt(lang, "Bu bo‘limda bron topilmadi", "В этом разделе броней нет", "No bookings in this section")}</h2>
                <p className="mt-1 text-base text-[var(--muted)]">{txt(lang, "Boshqa holatni tanlang yoki barcha bronlarni ko‘ring.", "Выберите другой статус или посмотрите все бронирования.", "Choose another status or view all bookings.")}</p>
                <button type="button" onClick={() => setFilter("all")} className="cp-action mt-4 rounded-lg border border-[var(--line-gold)] px-4 py-2 text-base text-[var(--accent)] hover:bg-[var(--hover)]">{txt(lang, "Barcha bronlarga qaytish", "Ко всем броням", "Back to all bookings")}</button>
              </div>
            )}
          </div>
        </div>

        <aside className="grid content-start gap-3">
          <section className="cp-panel overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)]">
            <div className="bookings-profile-image relative h-[171px] bg-cover bg-center" style={{ backgroundImage: `url('${"/images/home/santorini.webp"}')` }}>
              <div className="bookings-profile-shade absolute inset-0" />
              <h2 className="absolute inset-x-5 bottom-4 text-xl text-[var(--on-photo)]">{txt(lang, "Bronlar haqida qisqacha", "Обзор бронирований", "Booking overview")}</h2>
            </div>
            <div className="grid grid-cols-4 divide-x divide-[var(--line)] cp-booking-stats px-3 py-4 text-center">
              <Stat icon={Plane} value={records.length} label={txt(lang, "Jami bronlar", "Всего броней", "Total bookings")} />
              <Stat icon={CalendarDays} value={upcomingCount} label={statusLabel("upcoming", lang)} />
              <Stat icon={CheckCircle2} value={completedCount} label={statusLabel("completed", lang)} />
              <Stat icon={XCircle} value={cancelledCount} label={statusLabel("cancelled", lang)} />
            </div>
          </section>

          <section className="cp-photo-panel bookings-promo relative h-[187px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: `url('${"/images/home/santorini.webp"}')` }}>
            <div className="bookings-promo-shade absolute inset-0" />
            <div className="relative flex h-full flex-col items-start justify-center px-6">
              <h2 className="text-[23px] font-semibold text-[var(--accent)]">{txt(lang, "Yangi sayohatga tayyormisiz?", "Готовы к новой поездке?", "Ready for a new trip?")}</h2>
              <p className="mt-2 max-w-[285px] text-[16px] leading-5 text-[var(--secondary)]">{txt(lang, "Dunyoning go‘zal maskanlarini kashf eting.", "Откройте красивые места мира.", "Discover beautiful places around the world.")}</p>
              <Link href="/destinations" className="gold-button mt-4 inline-flex items-center gap-3 rounded-lg px-5 py-3 text-[15px] font-semibold text-black">{txt(lang, "Yo‘nalishlarni ko‘rish", "Смотреть направления", "View destinations")} <ArrowRight size={17} /></Link>
            </div>
          </section>

          <section className="cp-photo-panel bookings-help relative h-[174px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: "url('/images/trip-builder/park.webp')" }}>
            <div className="bookings-help-shade absolute inset-0" />
            <div className="relative flex h-full flex-col justify-center px-6">
              <div className="flex items-center gap-4"><CircleHelp size={35} className="shrink-0 text-[var(--accent)]" /><div><h2 className="text-[19px] font-semibold">{txt(lang, "Savollaringiz bormi?", "Остались вопросы?", "Have questions?")}</h2><p className="mt-1 text-[14px] text-[var(--secondary)]">{txt(lang, "Tur tafsilotlarini yo‘nalish sahifasida ko‘ring.", "Подробности тура смотрите на странице направления.", "See tour details on the destination page.")}</p></div></div>
              <Link href="/destinations" className="gold-button mt-4 inline-flex w-fit items-center gap-3 rounded-lg px-5 py-2.5 text-[14px] font-semibold text-black">{txt(lang, "Turlarni ko‘rish", "Смотреть туры", "View tours")} <ArrowRight size={16} /></Link>
            </div>
          </section>
        </aside>
      </div>

      {selectedBooking && (
        <BookingDetails booking={selectedBooking} tour={bookingTour ? localizeTour(bookingTour, lang) : undefined} lang={lang} onClose={() => setSelectedId(null)} />
      )}
    </main>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Plane; value: number; label: string }) {
  return <div className="flex min-w-0 flex-col items-center gap-1 px-1"><Icon size={21} className="text-[var(--accent)]" /><strong className="text-[21px]">{value}</strong><span className="text-[12px] text-[var(--muted)]">{label}</span></div>;
}

function BookingCard({ booking, tour, lang, onDetails }: { booking: Booking; tour?: Tour; lang: Lang; onDetails: () => void }) {
  return (
    <article data-status={booking.status} className="cp-panel cp-booking-card group grid min-h-[198px] grid-cols-[32%_minmax(0,1fr)_212px] gap-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2.5 transition-colors hover:border-[var(--line-gold)]">
      <div className="relative min-h-[176px] overflow-hidden rounded-lg">
        <div className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: imageBackground(tour && tourImage(tour)) }} />
        <span data-status={booking.status} className="cp-status absolute left-2 top-2 inline-flex items-center gap-1 font-semibold">
          {booking.status === "upcoming" ? <Plane size={14} /> : <CheckCircle2 size={14} />}{booking.status === "upcoming" ? txt(lang, "Yaqin orada", "Скоро", "Coming up") : statusLabel(booking.status, lang)}
        </span>
      </div>
      <div className="flex min-w-0 flex-col justify-center py-2">
        <h2 className="text-[25px] font-semibold leading-tight">{tour?.name ?? booking.tourSlug}</h2>
        <p className="cp-booking-meta mt-1.5 flex items-center gap-2 text-[15px] text-[var(--secondary)]"><span className="text-xl leading-none">{tour?.flag}</span><span>{tour?.country ?? txt(lang, "Tur ma’lumoti mavjud emas", "Данные тура недоступны", "Tour data unavailable")}</span></p>
        <div className="mt-4 grid gap-1.5 text-[15px] text-[var(--secondary)]">
          <p className="cp-booking-meta flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-[var(--accent)]" />
            <span>{formatDate(booking.startDate, lang)} – {formatDate(booking.endDate, lang)}</span>
          </p>
          <p className="cp-booking-meta-pair flex items-center gap-2">
            <span className="cp-booking-meta inline-flex items-center gap-2">
              <Users size={16} className="shrink-0 text-[var(--accent)]" /><span>{peopleCount(lang, booking.travelers)}</span>
            </span>
            <span className="cp-booking-meta ml-3 inline-flex items-center gap-2">
              <Clock3 size={15} className="shrink-0 text-[var(--accent)]" /><span>{tour?.duration || "—"}</span>
            </span>
          </p>
          {(booking.hotel || booking.mealPlan) && <p className="cp-booking-meta flex items-start gap-2"><Hotel size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>{booking.hotel}{booking.mealPlan && <span className="block text-[13px]">{booking.mealPlan}</span>}</span></p>}
        </div>
      </div>
      <div className="cp-booking-card-summary flex flex-col justify-center border-l border-[var(--line)] px-4">
        <span data-status={booking.status} className="cp-status w-fit font-semibold">{statusLabel(booking.status, lang)}</span>
        <strong className="cp-booking-card-total mt-3 text-[27px] leading-none">{booking.total === undefined ? "—" : formatPrice(booking.total)}</strong>
        <span className="mt-1 text-[12px] text-[var(--muted)]">{txt(lang, "So‘rov narxi", "Стоимость заявки", "Request total")}</span>
        <button type="button" onClick={onDetails} className="cp-action gold-button mt-3 flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-[15px] font-semibold text-black">{txt(lang, "Batafsil ko‘rish", "Подробнее", "View details")} <ArrowRight size={17} /></button>
      </div>
    </article>
  );
}

function BookingDetails({ booking, tour, lang, onClose }: { booking: Booking; tour?: Tour; lang: Lang; onClose: () => void }) {
  return (
    <div className="cp-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="booking-detail-title" className="cp-dialog w-full max-w-[600px] overflow-hidden rounded-2xl border border-[var(--line-gold)] bg-[var(--surface-raised)] shadow-2xl">
        <div className="cp-booking-dialog-banner relative h-[165px] bg-cover bg-center" style={{ backgroundImage: imageBackground(tour && tourImage(tour)) }}><div className="absolute inset-0 bg-gradient-to-t from-[#121716]/85 to-transparent" /><h2 id="booking-detail-title" className="absolute bottom-4 left-6 font-serif text-[34px] text-white">{tour?.name ?? booking.tourSlug} · {txt(lang, "bron tafsilotlari", "детали брони", "booking details")}</h2><button type="button" aria-label={txt(lang, "Oynani yopish", "Закрыть окно", "Close window")} onClick={onClose} className="cp-action absolute right-4 top-4 rounded-full bg-black/70 p-2 text-white hover:bg-black"><X size={18} /></button></div>
        <div className="cp-booking-dialog-summary grid grid-cols-2 gap-x-8 gap-y-4 p-6 text-[15px]">
          <Detail label={txt(lang, "Bron raqami", "Номер брони", "Booking number")} value={booking.id} />
          <Detail label={txt(lang, "Holati", "Статус", "Status")} value={statusLabel(booking.status, lang)} />
          <Detail label={txt(lang, "Rasmiylashtirilgan sana", "Дата оформления", "Booked on")} value={formatDate(booking.bookedAt, lang)} />
          <Detail label={txt(lang, "Sayohat sanalari", "Даты поездки", "Travel dates")} value={`${formatDate(booking.startDate, lang)} – ${formatDate(booking.endDate, lang)}`} />
          <Detail label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, booking.travelers)} />
          <Detail label={txt(lang, "Davomiyligi", "Длительность", "Duration")} value={tour?.duration || "—"} />
          {booking.hotel && <Detail label={txt(lang, "Mehmonxona", "Отель", "Hotel")} value={booking.hotel} />}
          {booking.mealPlan && <Detail label={txt(lang, "Ovqatlanish", "Питание", "Meals")} value={booking.mealPlan} />}
          {booking.trip && <div className="col-span-2"><TripDetails trip={booking.trip} /></div>}
          <Detail label={txt(lang, "So‘rov narxi", "Стоимость заявки", "Request total")} value={booking.total === undefined ? "—" : formatPrice(booking.total)} />
        </div>
        <div className="flex justify-end px-6 py-4"><Link href={`/${booking.tourSlug}`} className="gold-button flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14px] font-semibold">{txt(lang, "Tur sahifasi", "Страница тура", "Tour page")} <ArrowRight size={15} /></Link></div>
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[13px] text-[var(--muted)]">{label}</p><p className="mt-1 font-semibold">{value}</p></div>;
}
