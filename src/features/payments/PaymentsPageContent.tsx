"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown, Clock3,
  CreditCard, Gift, Heart, Plane, SearchX, Settings, ShieldCheck,
  UserRound, X, XCircle,
} from "lucide-react";
import { demoBookings } from "@/data/bookings";
import { demoPayments } from "@/data/payments";
import { getTour } from "@/data/tours";
import type { Payment, PaymentStatus } from "@/types/payment";

type StatusFilter = "all" | PaymentStatus;
type DateFilter = "all" | "last30" | "2026" | "2025";

const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const filters: { value: StatusFilter; label: string; icon: typeof CreditCard }[] = [
  { value: "all", label: "Barchasi", icon: CreditCard },
  { value: "successful", label: "Muvaffaqiyatli", icon: CheckCircle2 },
  { value: "pending", label: "Jarayonda", icon: Clock3 },
  { value: "cancelled", label: "Bekor qilingan", icon: XCircle },
];

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

function formatAmount(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

function statusLabel(status: PaymentStatus) {
  if (status === "successful") return "Muvaffaqiyatli";
  if (status === "pending") return "Jarayonda";
  return "Bekor qilingan";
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
    <main className="min-w-[1500px] pb-12">
      <section className="relative h-[190px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1800')" }} />
        <div className="payments-hero-shade absolute inset-0" />
        <div className="relative mx-auto w-[calc(100%-88px)] pt-8">
          <p className="text-[12px] tracking-[4px] text-[#f5c65b]">— LUXURY TRAVEL</p>
          <h1 className="mt-1 font-serif text-[62px] leading-none"><span className="text-[#f5c65b]">To‘lovlar</span> tarixi</h1>
          <p className="mt-2 text-[20px] text-[#f2f2f2]">Barcha to‘lovlaringiz bir joyda</p>
        </div>
      </section>

      <div className="mx-auto grid w-[calc(100%-88px)] grid-cols-[272px_minmax(0,1fr)_376px] items-start gap-[18px] pt-[18px]">
        <aside aria-label="Shaxsiy kabinet menyusi" className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2">
          <SidebarUnavailable icon={UserRound} label="Profil ma’lumotlari" />
          <SidebarLink href="/bookings" icon={CalendarDays} label="Mening bronlarim" />
          <div className="flex h-[57px] items-center gap-7 rounded-lg bg-[var(--selected)] px-5 font-semibold text-[var(--accent)]"><CreditCard size={24} />To‘lovlar tarixi</div>
          <SidebarLink href="/favorites" icon={Heart} label="Sevimli yo‘nalishlar" />
          <SidebarUnavailable icon={Bell} label="Bildirishnomalar" />
          <SidebarUnavailable icon={ShieldCheck} label="Xavfsizlik" />
          <SidebarUnavailable icon={Settings} label="Sozlamalar" />
        </aside>

        <section aria-labelledby="payments-heading" className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 pb-3 pt-4">
          <div className="flex items-start justify-between gap-4 px-1">
            <div>
              <h2 id="payments-heading" className="text-[23px] font-semibold">To‘lovlar tarixi</h2>
              <p className="mt-1 text-[14px] text-[var(--muted)]">Barcha amallar va to‘lovlaringiz haqida ma’lumot</p>
            </div>
            <label className="relative flex h-[50px] w-[198px] shrink-0 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--input)] px-3">
              <CalendarDays size={20} className="shrink-0" />
              <span className="pointer-events-none absolute left-[43px] top-[5px] text-[10px] text-[var(--muted)]">Sana oralig‘i</span>
              <select aria-label="Sana oralig‘i" value={period} onChange={(event) => setPeriod(event.target.value as DateFilter)} className="h-full w-full appearance-none bg-transparent pl-0 pt-3 text-[12px] outline-none">
                <option value="all">Barchasi</option>
                <option value="last30">So‘nggi 30 kun</option>
                <option value="2026">2026-yil</option>
                <option value="2025">2025-yil</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none shrink-0" />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="To‘lov holati bo‘yicha filtrlash">
            {filters.map(({ value, label, icon: Icon }) => {
              const count = value === "all" ? demoPayments.length : demoPayments.filter((payment) => payment.status === value).length;
              return <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`flex h-[46px] items-center gap-2 rounded-lg border px-3 text-[12px] ${status === value ? "gold-button border-[#e6b643] font-semibold text-black" : "border-[var(--line)] bg-[var(--surface-detail)] hover:border-[var(--accent)]"}`}><Icon size={17} />{label} ({count})</button>;
            })}
          </div>

          <div className="mt-4 grid grid-cols-[140px_minmax(0,1fr)_136px_156px_104px] gap-3 px-2 pb-1 text-[10px] text-[var(--muted)]">
            <span>Sayohat</span><span>To‘lov va sana</span><span>Summa</span><span>Holat</span><span>Amal</span>
          </div>
          <div className="space-y-1">
            {visible.length ? visible.map((payment) => <PaymentRow key={payment.id} payment={payment} onDetails={() => setSelected(payment)} />) : (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] text-center">
                <SearchX size={31} className="text-[var(--accent)]" />
                <p className="mt-3 font-semibold">Bu filtrga mos to‘lov topilmadi.</p>
                <p className="mt-1 text-[12px] text-[var(--muted)]">Boshqa holat yoki sana oralig‘ini tanlang.</p>
                <button type="button" onClick={() => { setStatus("all"); setPeriod("all"); }} className="mt-4 rounded-lg border border-[var(--line-gold)] px-4 py-2 text-[12px] text-[var(--accent)]">Filtrlarni tozalash</button>
              </div>
            )}
          </div>
          <p className="mt-3 text-[11px] text-[var(--muted)]">Barcha yozuvlar namuna. Haqiqiy to‘lov amalga oshirilmagan.</p>
        </section>

        <aside className="space-y-3">
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-[18px] font-semibold">To‘lovlar umumiy ko‘rinishi</h2>
            <p className="mt-3 text-[35px] font-bold text-[var(--accent)]">{formatAmount(successful)}</p>
            <p className="text-[13px] text-[var(--muted)]">Muvaffaqiyatli namuna to‘lovlar · USD</p>
            <div className="mt-5 space-y-3 text-[13px]">
              <SummaryRow icon={CheckCircle2} label="Muvaffaqiyatli" amount={successful} color="text-[#32ce77]" />
              <SummaryRow icon={Clock3} label="Jarayonda" amount={pending} color="text-[#f5c65b]" />
              <SummaryRow icon={XCircle} label="Bekor qilingan" amount={cancelled} color="text-[var(--muted)]" />
            </div>
          </section>
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-[18px] font-semibold">To‘lov usullari</h2>
            <p className="mt-1 text-[11px] text-[var(--muted)]">Faqat ko‘rgazmali karta namunalari</p>
            <div className="mt-3 divide-y divide-[var(--line-soft)]">
              <DemoCard brand="VISA" description="Visa · namuna" color="text-[#2852a7]" />
              <DemoCard brand="●●" description="Mastercard · namuna" color="text-[#e94d31]" />
              <DemoCard brand="UZ" description="Uzcard · namuna" color="text-[#3164a5]" />
            </div>
          </section>
          <Link href="/special-offers" className="flex min-h-[86px] items-center gap-4 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-5 hover:bg-[var(--hover)]">
            <Gift size={37} className="shrink-0 text-[var(--accent)]" />
            <div><p className="text-[14px] font-semibold text-[var(--accent)]">Maxsus takliflar siz uchun!</p><p className="mt-1 text-[11px] text-[var(--muted)]">Yangi sayohat takliflarini ko‘ring.</p></div>
            <ArrowRight size={17} className="ml-auto shrink-0 text-[var(--accent)]" />
          </Link>
        </aside>
      </div>
      {selected && <PaymentModal payment={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}

function SidebarLink({ href, icon: Icon, label }: { href: string; icon: typeof CreditCard; label: string }) {
  return <Link href={href} className="flex h-[57px] items-center gap-7 rounded-lg px-5 text-[14px] hover:bg-[var(--hover)]"><Icon size={24} className="text-[var(--muted)]" />{label}</Link>;
}

function SidebarUnavailable({ icon: Icon, label }: { icon: typeof CreditCard; label: string }) {
  return <span aria-disabled="true" title="Bu bo‘lim hali mavjud emas" className="flex h-[57px] items-center gap-7 px-5 text-[14px] text-[var(--muted)]"><Icon size={24} />{label}</span>;
}

function PaymentRow({ payment, onDetails }: { payment: Payment; onDetails: () => void }) {
  const tour = getTour(payment.tourSlug);
  if (!tour) return null;
  return <article className="grid min-h-[88px] grid-cols-[140px_minmax(0,1fr)_136px_156px_104px] items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] p-1.5">
    <Link href={`/${tour.slug}`} className="block h-[76px] overflow-hidden rounded-md bg-cover bg-center" style={{ backgroundImage: `url('${tour.image}')` }} aria-label={`${tour.name} tur sahifasi`} />
    <div className="min-w-0"><Link href={`/${tour.slug}`} className="font-semibold hover:text-[var(--accent)]">{tour.name}</Link><p className="mt-1 truncate text-[12px] text-[var(--muted)]">{formatDate(payment.date)} · {payment.id}</p><p className="mt-1 truncate text-[11px] text-[var(--muted)]">{payment.bookingId ? `Bron: ${payment.bookingId}` : "Alohida namuna"}</p></div>
    <div><p className="text-[19px] font-semibold">{formatAmount(payment.amount)}</p><p className="mt-1 text-[11px] text-[var(--muted)]">{payment.currency} · {payment.method}</p></div>
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-semibold ${payment.status === "successful" ? "payments-status-success" : payment.status === "pending" ? "payments-status-pending" : "payments-status-cancelled"}`}>{payment.status === "successful" ? <CheckCircle2 size={17} /> : payment.status === "pending" ? <Clock3 size={17} /> : <XCircle size={17} />}{statusLabel(payment.status)}</span>
    <button type="button" onClick={onDetails} className="flex items-center justify-center gap-2 rounded-md border border-[var(--line-gold)] px-2 py-2 text-[12px] font-semibold text-[var(--accent)] hover:bg-[var(--hover)]">Batafsil <ArrowRight size={16} /></button>
  </article>;
}

function SummaryRow({ icon: Icon, label, amount, color }: { icon: typeof CreditCard; label: string; amount: number; color: string }) {
  return <div className="flex items-center gap-2"><Icon size={22} className={color} /><span className="text-[var(--secondary)]">{label}</span><strong className="ml-auto">{formatAmount(amount)}</strong></div>;
}

function DemoCard({ brand, description, color }: { brand: string; description: string; color: string }) {
  return <div className="flex items-center gap-3 py-2"><span className={`flex h-10 w-[60px] items-center justify-center rounded bg-white text-[18px] font-black italic ${color}`}>{brand}</span><div><p className="text-[13px] font-medium">{description}</p><p className="text-[11px] text-[var(--muted)]">Saqlanmagan ko‘rgazmali karta</p></div></div>;
}

function PaymentModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const tour = getTour(payment.tourSlug);
  const booking = demoBookings.find((item) => item.id === payment.bookingId);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title" className="w-full max-w-[510px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] shadow-2xl">
      <div className="flex items-start justify-between border-b border-[var(--line)] px-6 py-5"><div><h2 id="payment-dialog-title" className="text-xl font-semibold">To‘lov tafsilotlari</h2><p className="mt-1 text-[12px] text-[var(--muted)]">Demonstratsiya yozuvi</p></div><button type="button" onClick={onClose} aria-label="Yopish" className="rounded-md p-1 hover:bg-[var(--hover)]"><X size={22} /></button></div>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-5 px-6 py-6 text-[13px]">
        <Detail label="Tranzaksiya raqami" value={payment.id} />
        <Detail label="Sana" value={formatDate(payment.date)} />
        <Detail label="Yo‘nalish" value={tour?.name ?? "—"} />
        <Detail label="Summa va valyuta" value={`${formatAmount(payment.amount)} ${payment.currency}`} />
        <Detail label="Holat" value={statusLabel(payment.status)} />
        <Detail label="To‘lov usuli" value={payment.method} />
        <Detail label="Bog‘langan bron" value={booking?.id ?? "Bog‘lanmagan alohida namuna"} />
      </dl>
      <div className="border-t border-[var(--line)] px-6 py-4"><p className="text-[12px] text-[var(--muted)]">Bu ma’lumotlar namuna. Haqiqiy moliyaviy operatsiya bajarilmagan.</p>{tour && <Link href={`/${tour.slug}`} className="mt-3 inline-flex items-center gap-2 text-[13px] text-[var(--accent)] hover:underline">Tur sahifasi <Plane size={15} /></Link>}</div>
    </section>
  </div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[11px] text-[var(--muted)]">{label}</dt><dd className="mt-1 break-words font-semibold">{value}</dd></div>;
}
