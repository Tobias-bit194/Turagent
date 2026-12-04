"use client";

import { tourImage } from "@/features/layout/travelPresentation";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown, Clock3,
  CreditCard, Gift, Heart, Plane, SearchX, Settings, ShieldCheck,
  UserRound, X, XCircle,
} from "lucide-react";
import { demoBookings } from "@/data/bookings";
import { demoPayments } from "@/data/payments";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt, type Lang } from "@/i18n/text";
import type { Payment, PaymentStatus } from "@/types/payment";

type StatusFilter = "all" | PaymentStatus;
type DateFilter = "all" | "last30" | "2026" | "2025";

const months: Record<Lang, string[]> = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const filters: { value: StatusFilter; icon: typeof CreditCard }[] = [
  { value: "all", icon: CreditCard },
  { value: "successful", icon: CheckCircle2 },
  { value: "pending", icon: Clock3 },
  { value: "cancelled", icon: XCircle },
];

function formatDate(value: string, lang: Lang) {
  const [year, month, day] = value.split("-").map(Number);
  return `${day} ${months[lang][month - 1]} ${year}`;
}

function formatAmount(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

function statusLabel(status: PaymentStatus, lang: Lang) {
  if (status === "successful") return txt(lang, "Muvaffaqiyatli", "Успешно", "Successful");
  if (status === "pending") return txt(lang, "Jarayonda", "В обработке", "Pending");
  return txt(lang, "Bekor qilingan", "Отменено", "Cancelled");
}

function filterLabel(value: StatusFilter, lang: Lang) {
  if (value === "all") return txt(lang, "Barchasi", "Все", "All");
  return statusLabel(value, lang);
}

function matchesDate(payment: Payment, period: DateFilter) {
  if (period === "all") return true;
  if (period === "2026" || period === "2025") return payment.date.startsWith(period);
  const today = new Date();
  const date = new Date(`${payment.date}T00:00:00`);
  const cutoff = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30);
  return date >= cutoff && date <= today;
}

export default function PaymentsPageContent() {
  const lang = useLang();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [period, setPeriod] = useState<DateFilter>("all");
  const [selected, setSelected] = useState<Payment | null>(null);
  const visible = demoPayments.filter((payment) =>
    (status === "all" || payment.status === status) && matchesDate(payment, period),
  );
  const successful = demoPayments.filter((payment) => payment.status === "successful").reduce((sum, payment) => sum + payment.amount, 0);
  const pending = demoPayments.filter((payment) => payment.status === "pending").reduce((sum, payment) => sum + payment.amount, 0);
  const cancelled = demoPayments.filter((payment) => payment.status === "cancelled").reduce((sum, payment) => sum + payment.amount, 0);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <main className="cp-main pb-12">
      <section className="cp-hero relative h-[190px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/home/hero.webp')" }} />
        <div className="payments-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto w-[calc(100%-88px)] pt-8">
          <p className="text-[14px] tracking-[4px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[62px] leading-none"><span className="text-[#1F7071]">{txt(lang, "To‘lovlar", "История", "Payment")}</span> {txt(lang, "tarixi", "платежей", "history")}</h1>
          <p className="mt-2 text-[22px] text-[#FFFFFF]">{txt(lang, "Barcha to‘lovlaringiz bir joyda", "Все ваши платежи в одном месте", "All your payments in one place")}</p>
        </div>
      </section>

      <div className="cp-wrap mx-auto grid w-[calc(100%-88px)] grid-cols-[272px_minmax(0,1fr)_376px] cp-payments-layout items-start gap-[18px] pt-[18px]">
        <aside aria-label={txt(lang, "Shaxsiy kabinet menyusi", "Меню личного кабинета", "Account menu")} className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2">
          <SidebarUnavailable icon={UserRound} label={txt(lang, "Profil ma’lumotlari", "Данные профиля", "Profile details")} unavailable={txt(lang, "Bu bo‘lim hali mavjud emas", "Этот раздел пока недоступен", "This section is not available yet")} />
          <SidebarLink href="/bookings" icon={CalendarDays} label={txt(lang, "Mening bronlarim", "Мои брони", "My bookings")} />
          <div className="flex h-[57px] items-center gap-7 rounded-lg bg-[var(--selected)] px-5 font-semibold text-[var(--accent)]"><CreditCard size={24} />{txt(lang, "To‘lovlar tarixi", "История платежей", "Payment history")}</div>
          <SidebarLink href="/favorites" icon={Heart} label={txt(lang, "Sevimli yo‘nalishlar", "Избранные направления", "Favorite destinations")} />
          <SidebarUnavailable icon={Bell} label={txt(lang, "Bildirishnomalar", "Уведомления", "Notifications")} unavailable={txt(lang, "Bu bo‘lim hali mavjud emas", "Этот раздел пока недоступен", "This section is not available yet")} />
          <SidebarUnavailable icon={ShieldCheck} label={txt(lang, "Xavfsizlik", "Безопасность", "Security")} unavailable={txt(lang, "Bu bo‘lim hali mavjud emas", "Этот раздел пока недоступен", "This section is not available yet")} />
          <SidebarUnavailable icon={Settings} label={txt(lang, "Sozlamalar", "Настройки", "Settings")} unavailable={txt(lang, "Bu bo‘lim hali mavjud emas", "Этот раздел пока недоступен", "This section is not available yet")} />
        </aside>

        <section aria-labelledby="payments-heading" className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 pb-3 pt-4">
          <div className="flex items-start justify-between gap-4 px-1">
            <div>
              <h2 id="payments-heading" className="text-[25px] font-semibold">{txt(lang, "To‘lovlar tarixi", "История платежей", "Payment history")}</h2>
              <p className="mt-1 text-[16px] text-[var(--muted)]">{txt(lang, "Barcha amallar va to‘lovlaringiz haqida ma’lumot", "Сведения обо всех операциях и платежах", "Details of all your transactions and payments")}</p>
            </div>
            <label className="cp-inset relative flex h-[50px] w-[198px] shrink-0 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--input)] px-3">
              <CalendarDays size={20} className="shrink-0" />
              <span className="pointer-events-none absolute left-[43px] top-[5px] text-[12px] text-[var(--muted)]">{txt(lang, "Sana oralig‘i", "Период", "Date range")}</span>
              <select aria-label={txt(lang, "Sana oralig‘i", "Период", "Date range")} value={period} onChange={(event) => setPeriod(event.target.value as DateFilter)} className="cp-input h-full w-full appearance-none bg-transparent pl-0 pt-3 text-[14px] outline-none">
                <option value="all">{txt(lang, "Barchasi", "Все", "All")}</option>
                <option value="last30">{txt(lang, "So‘nggi 30 kun", "Последние 30 дней", "Last 30 days")}</option>
                <option value="2026">{txt(lang, "2026-yil", "2026 год", "Year 2026")}</option>
                <option value="2025">{txt(lang, "2025-yil", "2025 год", "Year 2025")}</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none shrink-0" />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label={txt(lang, "To‘lov holati bo‘yicha filtrlash", "Фильтр по статусу платежа", "Filter by payment status")}>
            {filters.map(({ value, icon: Icon }) => {
              const count = value === "all" ? demoPayments.length : demoPayments.filter((payment) => payment.status === value).length;
              return <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`cp-action ${`flex h-[46px] items-center gap-2 rounded-lg border px-3 text-[14px] ${status === value ? "gold-button border-[#1F7071] font-semibold text-black" : "border-[var(--line)] bg-[var(--surface-detail)] hover:border-[var(--accent)]"}`}`}><Icon size={17} />{filterLabel(value, lang)} ({count})</button>;
            })}
          </div>

          <div className="mt-4 grid grid-cols-[140px_minmax(0,1fr)_136px_156px_104px] cp-transaction-grid gap-3 px-2 pb-1 text-[12px] text-[var(--muted)]">
            <span>{txt(lang, "Sayohat", "Поездка", "Trip")}</span><span>{txt(lang, "To‘lov va sana", "Платёж и дата", "Payment and date")}</span><span>{txt(lang, "Summa", "Сумма", "Amount")}</span><span>{txt(lang, "Holat", "Статус", "Status")}</span><span>{txt(lang, "Amal", "Действие", "Action")}</span>
          </div>
          <div className="space-y-1">
            <CatalogStatus layout="rows" />
            {visible.length ? visible.map((payment) => <PaymentRow key={payment.id} payment={payment} onDetails={() => setSelected(payment)} />) : (
              <div className="cp-panel cp-inset flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] text-center">
                <SearchX size={31} className="text-[var(--accent)]" />
                <p className="mt-3 font-semibold">{txt(lang, "Bu filtrga mos to‘lov topilmadi.", "Платежей по этому фильтру нет.", "No payments match this filter.")}</p>
                <p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, "Boshqa holat yoki sana oralig‘ini tanlang.", "Выберите другой статус или период.", "Choose another status or date range.")}</p>
                <button type="button" onClick={() => { setStatus("all"); setPeriod("all"); }} className="cp-action mt-4 rounded-lg border border-[var(--line-gold)] px-4 py-2 text-[14px] text-[var(--accent)]">{txt(lang, "Filtrlarni tozalash", "Сбросить фильтры", "Clear filters")}</button>
              </div>
            )}
          </div>
          <p className="mt-3 text-[13px] text-[var(--muted)]">{txt(lang, "Barcha yozuvlar namuna. Haqiqiy to‘lov amalga oshirilmagan.", "Все записи — образец. Реальный платёж не проводился.", "All records are samples. No real payment was made.")}</p>
        </section>

        <aside className="space-y-3">
          <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-[20px] font-semibold">{txt(lang, "To‘lovlar umumiy ko‘rinishi", "Обзор платежей", "Payments overview")}</h2>
            <p className="mt-3 text-[35px] font-bold text-[var(--accent)]">{formatAmount(successful)}</p>
            <p className="text-[15px] text-[var(--muted)]">{txt(lang, "Muvaffaqiyatli namuna to‘lovlar · USD", "Успешные образцы платежей · USD", "Successful sample payments · USD")}</p>
            <div className="mt-5 space-y-3 text-[15px]">
              <SummaryRow icon={CheckCircle2} label={statusLabel("successful", lang)} amount={successful} color="text-[#32ce77]" />
              <SummaryRow icon={Clock3} label={statusLabel("pending", lang)} amount={pending} color="text-[#1F7071]" />
              <SummaryRow icon={XCircle} label={statusLabel("cancelled", lang)} amount={cancelled} color="text-[var(--muted)]" />
            </div>
          </section>
          <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-[20px] font-semibold">{txt(lang, "To‘lov usullari", "Способы оплаты", "Payment methods")}</h2>
            <p className="mt-1 text-[13px] text-[var(--muted)]">{txt(lang, "Faqat ko‘rgazmali karta namunalari", "Только показательные образцы карт", "Display-only card samples")}</p>
            <div className="mt-3 divide-y divide-[var(--line-soft)]">
              <DemoCard brand="VISA" description={txt(lang, "Visa · namuna", "Visa · образец", "Visa · sample")} note={txt(lang, "Saqlanmagan ko‘rgazmali karta", "Несохранённая показательная карта", "Unsaved display card")} color="text-[#2852a7]" />
              <DemoCard brand="●●" description={txt(lang, "Mastercard · namuna", "Mastercard · образец", "Mastercard · sample")} note={txt(lang, "Saqlanmagan ko‘rgazmali karta", "Несохранённая показательная карта", "Unsaved display card")} color="text-[#e94d31]" />
              <DemoCard brand="UZ" description={txt(lang, "Uzcard · namuna", "Uzcard · образец", "Uzcard · sample")} note={txt(lang, "Saqlanmagan ko‘rgazmali karta", "Несохранённая показательная карта", "Unsaved display card")} color="text-[#3164a5]" />
            </div>
          </section>
          <Link href="/special-offers" className="flex min-h-[86px] items-center gap-4 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-5 hover:bg-[var(--hover)]">
            <Gift size={37} className="shrink-0 text-[var(--accent)]" />
            <div><p className="text-[16px] font-semibold text-[var(--accent)]">{txt(lang, "Maxsus takliflar siz uchun!", "Специальные предложения для вас!", "Special offers for you!")}</p><p className="mt-1 text-[13px] text-[var(--muted)]">{txt(lang, "Yangi sayohat takliflarini ko‘ring.", "Смотрите новые предложения поездок.", "See new travel offers.")}</p></div>
            <ArrowRight size={17} className="ml-auto shrink-0 text-[var(--accent)]" />
          </Link>
        </aside>
      </div>
      {selected && <PaymentModal payment={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}

function SidebarLink({ href, icon: Icon, label }: { href: string; icon: typeof CreditCard; label: string }) {
  return <Link href={href} className="flex h-[57px] items-center gap-7 rounded-lg px-5 text-[16px] hover:bg-[var(--hover)]"><Icon size={24} className="text-[var(--muted)]" />{label}</Link>;
}

function SidebarUnavailable({ icon: Icon, label, unavailable }: { icon: typeof CreditCard; label: string; unavailable: string }) {
  return <span aria-disabled="true" title={unavailable} className="flex h-[57px] items-center gap-7 px-5 text-[16px] text-[var(--muted)]"><Icon size={24} />{label}</span>;
}

function PaymentRow({ payment, onDetails }: { payment: Payment; onDetails: () => void }) {
  const { getTour, loading } = useTours();
  const lang = useLang();
  const source = getTour(payment.tourSlug);
  if (loading) return null;
  const tour = source ? localizeTour(source, lang) : undefined;
  const name = tour?.name ?? payment.tourSlug;
  return <article className="cp-payment-row grid min-h-[88px] grid-cols-[140px_minmax(0,1fr)_136px_156px_104px] cp-transaction-grid items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] p-1.5">
    <Link href={`/${payment.tourSlug}`} className="block h-[76px] overflow-hidden rounded-md bg-cover bg-center" style={{ backgroundImage: `url('${tour ? tourImage(tour) : "/images/tour-placeholder.svg"}')` }} aria-label={txt(lang, `${name} tur sahifasi`, `Страница тура ${name}`, `${name} tour page`)} />
    <div className="min-w-0"><Link href={`/${payment.tourSlug}`} className="font-semibold hover:text-[var(--accent)]">{name}</Link><p className="mt-1 truncate text-[14px] text-[var(--muted)]">{formatDate(payment.date, lang)} · {payment.id}</p><p className="mt-1 truncate text-[13px] text-[var(--muted)]">{payment.bookingId ? `${txt(lang, "Bron", "Бронь", "Booking")}: ${payment.bookingId}` : txt(lang, "Alohida namuna", "Отдельный образец", "Standalone sample")}</p></div>
    <div><p className="text-[21px] font-semibold">{formatAmount(payment.amount)}</p><p className="mt-1 text-[13px] text-[var(--muted)]">{payment.currency} · {payment.method}</p></div>
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-2 text-[13px] font-semibold ${payment.status === "successful" ? "payments-status-success" : payment.status === "pending" ? "payments-status-pending" : "payments-status-cancelled"}`}>{payment.status === "successful" ? <CheckCircle2 size={17} /> : payment.status === "pending" ? <Clock3 size={17} /> : <XCircle size={17} />}{statusLabel(payment.status, lang)}</span>
    <button type="button" onClick={onDetails} className="cp-action flex items-center justify-center gap-2 rounded-md border border-[var(--line-gold)] px-2 py-2 text-[14px] font-semibold text-[var(--accent)] hover:bg-[var(--hover)]">{txt(lang, "Batafsil", "Подробнее", "Details")} <ArrowRight size={16} /></button>
  </article>;
}

function SummaryRow({ icon: Icon, label, amount, color }: { icon: typeof CreditCard; label: string; amount: number; color: string }) {
  return <div className="flex items-center gap-2"><Icon size={22} className={color} /><span className="text-[var(--secondary)]">{label}</span><strong className="ml-auto">{formatAmount(amount)}</strong></div>;
}

function DemoCard({ brand, description, note, color }: { brand: string; description: string; note: string; color: string }) {
  return <div className="flex items-center gap-3 py-2"><span className={`flex h-10 w-[60px] items-center justify-center rounded bg-white text-[20px] font-black italic ${color}`}>{brand}</span><div><p className="text-[15px] font-medium">{description}</p><p className="text-[13px] text-[var(--muted)]">{note}</p></div></div>;
}

function PaymentModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const { getTour } = useTours();
  const lang = useLang();
  const source = getTour(payment.tourSlug);
  const tour = source ? localizeTour(source, lang) : undefined;
  const booking = demoBookings.find((item) => item.id === payment.bookingId);
  return <div className="cp-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title" className="cp-dialog w-full max-w-[510px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] shadow-2xl">
      <div className="flex items-start justify-between border-b border-[var(--line)] px-6 py-5"><div><h2 id="payment-dialog-title" className="text-xl font-semibold">{txt(lang, "To‘lov tafsilotlari", "Детали платежа", "Payment details")}</h2><p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, "Demonstratsiya yozuvi", "Демонстрационная запись", "Demonstration record")}</p></div><button type="button" onClick={onClose} aria-label={txt(lang, "Yopish", "Закрыть", "Close")} className="cp-action rounded-md p-1 hover:bg-[var(--hover)]"><X size={22} /></button></div>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-5 px-6 py-6 text-[15px]">
        <Detail label={txt(lang, "Tranzaksiya raqami", "Номер транзакции", "Transaction number")} value={payment.id} />
        <Detail label={txt(lang, "Sana", "Дата", "Date")} value={formatDate(payment.date, lang)} />
        <Detail label={txt(lang, "Yo‘nalish", "Направление", "Destination")} value={tour?.name ?? "—"} />
        <Detail label={txt(lang, "Summa va valyuta", "Сумма и валюта", "Amount and currency")} value={`${formatAmount(payment.amount)} ${payment.currency}`} />
        <Detail label={txt(lang, "Holat", "Статус", "Status")} value={statusLabel(payment.status, lang)} />
        <Detail label={txt(lang, "To‘lov usuli", "Способ оплаты", "Payment method")} value={payment.method} />
        <Detail label={txt(lang, "Bog‘langan bron", "Связанная бронь", "Linked booking")} value={booking?.id ?? txt(lang, "Bog‘lanmagan alohida namuna", "Отдельный образец без связи", "Unlinked standalone sample")} />
      </dl>
      <div className="border-t border-[var(--line)] px-6 py-4"><p className="text-[14px] text-[var(--muted)]">{txt(lang, "Bu ma’lumotlar namuna. Haqiqiy moliyaviy operatsiya bajarilmagan.", "Это образец. Реальная финансовая операция не выполнялась.", "These details are a sample. No real financial transaction was made.")}</p>{tour && <Link href={`/${tour.slug}`} className="mt-3 inline-flex items-center gap-2 text-[15px] text-[var(--accent)] hover:underline">{txt(lang, "Tur sahifasi", "Страница тура", "Tour page")} <Plane size={15} /></Link>}</div>
    </section>
  </div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[13px] text-[var(--muted)]">{label}</dt><dd className="mt-1 break-words font-semibold">{value}</dd></div>;
}
