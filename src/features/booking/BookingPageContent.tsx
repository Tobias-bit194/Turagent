"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  UserRound,
  Users,
} from "lucide-react";

import type { Tour } from "@/types/tour";

type Props = { tour?: Tour };
type Step = 0 | 1 | 2 | 3;
type Field = "date" | "travelers" | "firstName" | "lastName" | "email" | "phone";
type Errors = Partial<Record<Field, string>>;

const steps = [
  { title: "Sayohat ma’lumotlari", note: "Sana va sayohatchilar", icon: CalendarDays },
  { title: "Yo‘lovchi ma’lumotlari", note: "Bog‘lanish ma’lumotlari", icon: UserRound },
  { title: "Tekshirish", note: "Ma’lumotlarni ko‘rish", icon: CheckCircle2 },
];

function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` === value && value >= todayLocal();
}

function displayDate(value: string) {
  if (!value) return "Tanlanmagan";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function money(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

export default function BookingPageContent({ tour }: Props) {
  const [step, setStep] = useState<Step>(0);
  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function validateTravel() {
    const next: Errors = {};
    if (!date) next.date = "Afzal ko‘rgan sanangizni tanlang.";
    else if (!validDate(date)) next.date = "Bugungi yoki keyingi haqiqiy sanani tanlang.";
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 5) next.travelers = "Sayohatchilar soni 1 dan 5 gacha bo‘lishi kerak.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateContact() {
    const next: Errors = {};
    if (!firstName.trim()) next.firstName = "Ismingizni kiriting.";
    if (!lastName.trim()) next.lastName = "Familiyangizni kiriting.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "To‘g‘ri email manzilini kiriting.";
    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone.trim()) || phone.replace(/\D/g, "").length < 7) next.phone = "To‘g‘ri telefon raqamini kiriting.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function continueStep() {
    if (step === 0 && validateTravel()) setStep(1);
    if (step === 1 && validateContact()) setStep(2);
    if (step === 2) {
      if (!validateTravel()) { setStep(0); return; }
      if (!validateContact()) { setStep(1); return; }
      setStep(3);
    }
  }

  function clearError(field: Field) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  return (
    <main className="pb-16">
      <section className="relative h-[232px] overflow-hidden border-b border-[var(--line-gold)] text-white" style={tour ? { backgroundImage: `url('${tour.image}')`, backgroundSize: "cover", backgroundPosition: "center 45%" } : undefined}>
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/65 to-black/20" />
        <div className="relative mx-auto flex h-full w-[calc(100%-160px)] flex-col justify-center">
          <Link href="/destinations" className="mb-4 inline-flex w-fit items-center gap-2 text-[14px] font-semibold text-[#f5c65b] hover:underline"><ArrowLeft size={18} /> Yo‘nalishga qaytish</Link>
          {tour && <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#f5c65b]">{tour.country}</p>}
          <h1 className="font-serif text-[60px] leading-none">{tour ? tour.name : "Bron qilish"}</h1>
          {tour && <p className="mt-2 text-[21px] font-semibold">Bron qilish</p>}
          <p className="mt-1 text-[16px] text-[#e4e4e7]">Sayohatingizning barcha tafsilotlarini tanlang</p>
        </div>
      </section>

      {!tour ? (
        <section className="mx-auto mt-12 max-w-[720px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-8 py-12 text-center">
          <h2 className="text-[25px] font-semibold">Sayohat topilmadi</h2>
          <p className="mt-3 text-[var(--muted)]">Bron qilish uchun yo‘nalishlar ro‘yxatidan mavjud sayohatni tanlang.</p>
          <Link href="/destinations" className="gold-button mt-7 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-black">Yo‘nalishlarga qaytish <ArrowRight size={18} /></Link>
        </section>
      ) : step === 3 ? (
        <section className="mx-auto mt-16 max-w-[770px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-10 py-14 text-center">
          <CheckCircle2 size={56} className="mx-auto text-[var(--accent)]" />
          <h2 className="mt-5 text-[28px] font-semibold">Demo jarayon yakunlandi</h2>
          <p className="mt-4 text-[17px] text-[var(--secondary)]">Bu demo bron qilish jarayoni. Haqiqiy bron yaratilmagan.</p>
          <p className="mt-2 text-[13px] text-[var(--muted)]">Ma’lumotlaringiz saqlanmadi yoki yuborilmadi.</p>
          <Link href="/destinations" className="gold-button mt-8 inline-flex items-center gap-2 rounded-lg px-7 py-3 font-semibold text-black">Turlarga qaytish <ArrowRight size={18} /></Link>
        </section>
      ) : (
        <div className="mx-auto w-[calc(100%-160px)]">
          <ol className="grid grid-cols-3 gap-5 py-5" aria-label="Bron qilish bosqichlari">
            {steps.map(({ title, note, icon: Icon }, index) => <li key={title} className="flex items-center gap-4 border-b border-[var(--line)] pb-5">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${index === step ? "border-[#f5c65b] bg-[#f5c65b] text-black" : index < step ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)]"}`}>{index < step ? <Check size={22} /> : <Icon size={21} />}</span>
              <span><strong className={`block text-[14px] ${index === step ? "text-[var(--foreground)]" : "text-[var(--secondary)]"}`}>{index + 1}. {title}</strong><small className="mt-1 block text-[12px] text-[var(--muted)]">{note}</small></span>
            </li>)}
          </ol>

          <div className="grid grid-cols-[minmax(0,1fr)_480px] items-start gap-12">
            <div className="pt-1">
              {step === 0 && <section aria-labelledby="travel-title">
                <div className="mb-6 flex items-start gap-4"><CalendarDays className="mt-1 text-[var(--accent)]" size={32} /><div><h2 id="travel-title" className="text-[23px] font-semibold">Sayohat ma’lumotlarini tanlang</h2><p className="mt-1 text-[14px] text-[var(--secondary)]">O‘zingizga qulay sanani va sayohatchilar sonini kiriting</p></div></div>
                <div className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-7">
                  <label htmlFor="preferred-date" className="block text-[15px] font-semibold">Afzal ko‘rgan sayohat sanasi <span className="text-[var(--accent)]">*</span></label>
                  <p className="mt-1 text-[12px] text-[var(--muted)]">Bu sana uchun joy mavjudligi tasdiqlanmagan.</p>
                  <input id="preferred-date" type="date" value={date} onChange={(event) => { setDate(event.target.value); clearError("date"); }} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "date-error" : undefined} className="mt-4 h-[52px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[15px] text-[var(--foreground)] outline-none focus:border-[var(--accent)]" />
                  {errors.date && <p id="date-error" className="mt-2 text-[12px] text-[var(--booking-error)]">{errors.date}</p>}
                </div>
                <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-7">
                  <h3 className="flex items-center gap-3 text-[17px] font-semibold"><Users size={23} className="text-[var(--accent)]" /> Sayohatchilar soni <span className="text-[var(--accent)]">*</span></h3>
                  <p className="mt-1 text-[12px] text-[var(--muted)]">Bir jarayonda 1–5 kishi uchun hisoblang.</p>
                  <div className="mt-5 flex w-[190px] items-center justify-between rounded-lg border border-[var(--line-gold)] bg-[var(--input)] p-1">
                    <button type="button" aria-label="Sayohatchilar sonini kamaytirish" disabled={travelers <= 1} onClick={() => { setTravelers(travelers - 1); clearError("travelers"); }} className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-[var(--hover)] disabled:opacity-40"><Minus size={18} /></button>
                    <output aria-live="polite" className="text-[18px] font-semibold">{travelers}</output>
                    <button type="button" aria-label="Sayohatchilar sonini oshirish" disabled={travelers >= 5} onClick={() => { setTravelers(travelers + 1); clearError("travelers"); }} className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-[var(--hover)] disabled:opacity-40"><Plus size={18} /></button>
                  </div>
                  {errors.travelers && <p className="mt-2 text-[12px] text-[var(--booking-error)]">{errors.travelers}</p>}
                </div>
              </section>}

              {step === 1 && <section aria-labelledby="contact-title">
                <div className="mb-6 flex items-start gap-4"><UserRound className="mt-1 text-[var(--accent)]" size={32} /><div><h2 id="contact-title" className="text-[23px] font-semibold">Yo‘lovchi ma’lumotlari</h2><p className="mt-1 text-[14px] text-[var(--secondary)]">Bog‘lanish uchun asosiy ma’lumotlarni kiriting</p></div></div>
                <div className="grid grid-cols-2 gap-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-7">
                  <ContactField id="first-name" label="Ism" value={firstName} onChange={(value) => { setFirstName(value); clearError("firstName"); }} error={errors.firstName} autoComplete="given-name" />
                  <ContactField id="last-name" label="Familiya" value={lastName} onChange={(value) => { setLastName(value); clearError("lastName"); }} error={errors.lastName} autoComplete="family-name" />
                  <ContactField id="email" label="Email" value={email} onChange={(value) => { setEmail(value); clearError("email"); }} error={errors.email} type="email" autoComplete="email" />
                  <ContactField id="phone" label="Telefon" value={phone} onChange={(value) => { setPhone(value); clearError("phone"); }} error={errors.phone} type="tel" autoComplete="tel" />
                </div>
                <p className="mt-3 text-[12px] text-[var(--muted)]">Ma’lumotlar faqat ushbu sahifada ko‘rsatiladi; yuborilmaydi va saqlanmaydi.</p>
              </section>}

              {step === 2 && <section aria-labelledby="review-title">
                <div className="mb-6 flex items-start gap-4"><CheckCircle2 className="mt-1 text-[var(--accent)]" size={32} /><div><h2 id="review-title" className="text-[23px] font-semibold">Ma’lumotlarni tekshiring</h2><p className="mt-1 text-[14px] text-[var(--secondary)]">Demo jarayonni yakunlashdan oldin kiritilganlarni ko‘ring</p></div></div>
                <div className="space-y-4">
                  <ReviewCard title="Sayohat ma’lumotlari" onEdit={() => setStep(0)} rows={[["Yo‘nalish", `${tour.name}, ${tour.country}`], ["Afzal ko‘rgan sana", displayDate(date)], ["Sayohatchilar", `${travelers} kishi`]]} />
                  <ReviewCard title="Yo‘lovchi ma’lumotlari" onEdit={() => setStep(1)} rows={[["Ism va familiya", `${firstName.trim()} ${lastName.trim()}`], ["Email", email.trim()], ["Telefon", phone.trim()]]} />
                </div>
                <p className="mt-5 rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-4 text-[13px] text-[var(--secondary)]">Afzal ko‘rgan sana va narx bo‘yicha haqiqiy mavjudlik tasdiqlanmagan. Ushbu jarayon bron yoki to‘lov yaratmaydi.</p>
              </section>}
            </div>

            <aside aria-label="Tanlangan sayohat va narx" className="space-y-3">
              <div className="flex h-[126px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                <div role="img" aria-label={`${tour.name} manzarasi`} className="w-[44%] shrink-0 bg-cover bg-center" style={{ backgroundImage: `url('${tour.image}')` }} />
                <div className="flex min-w-0 flex-col justify-center px-4"><h2 className="text-[23px] font-semibold">{tour.name}</h2><p className="mt-1 text-[13px] text-[var(--secondary)]">{tour.flag} {tour.country}</p><p className="mt-2 flex items-center gap-1.5 text-[12px] text-[var(--muted)]"><CalendarDays size={15} className="text-[var(--accent)]" /> {tour.duration}</p></div>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-1">
                <SummaryRow icon={<MapPin size={20} />} label="Yo‘nalish" value={tour.name} />
                <SummaryRow icon={<CalendarDays size={20} />} label="Afzal sana" value={displayDate(date)} />
                <SummaryRow icon={<Users size={20} />} label="Sayohatchilar" value={`${travelers} kishi`} last />
              </div>
              <div className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-5">
                <h2 className="text-[18px] font-semibold">Umumiy narx</h2>
                <p className="mt-2 text-[13px] text-[var(--secondary)]">{money(tour.price)} / kishi × {travelers} kishi</p>
                <p aria-live="polite" className="mt-2 text-[36px] font-bold leading-none text-[var(--accent)]">{money(tour.price * travelers)}</p>
                <p className="mt-2 text-[11px] text-[var(--muted)]">Tur narxi asosidagi hisob. Qo‘shimcha xarajatlar kiritilmagan.</p>
                <button type="button" onClick={continueStep} className="gold-button mt-5 flex h-[48px] w-full items-center justify-center gap-3 rounded-lg text-[14px] font-semibold text-black">{step === 2 ? "Demo jarayonni yakunlash" : "Davom etish"} <ArrowRight size={19} /></button>
              </div>
              {step > 0 && <button type="button" onClick={() => { setErrors({}); setStep((step - 1) as Step); }} className="inline-flex items-center gap-2 px-1 py-2 text-[13px] text-[var(--accent)] hover:underline"><ArrowLeft size={17} /> Oldingi bosqichga qaytish</button>}
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}

function ContactField({ id, label, value, onChange, error, type = "text", autoComplete }: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; type?: string; autoComplete: string }) {
  return <div><label htmlFor={id} className="block text-[14px] font-semibold">{label} <span className="text-[var(--accent)]">*</span></label><input id={id} type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="mt-2 h-[48px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[14px] text-[var(--foreground)] outline-none focus:border-[var(--accent)]" />{error && <p id={`${id}-error`} className="mt-2 text-[12px] text-[var(--booking-error)]">{error}</p>}</div>;
}

function SummaryRow({ icon, label, value, last = false }: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return <div className={`flex min-h-[59px] items-center justify-between gap-3 text-[13px] ${last ? "" : "border-b border-[var(--line-soft)]"}`}><span className="flex items-center gap-3 text-[var(--secondary)]"><span className="text-[var(--accent)]">{icon}</span>{label}</span><strong className="text-right font-medium">{value}</strong></div>;
}

function ReviewCard({ title, rows, onEdit }: { title: string; rows: [string, string][]; onEdit: () => void }) {
  return <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6"><div className="flex items-center justify-between"><h3 className="text-[17px] font-semibold">{title}</h3><button type="button" onClick={onEdit} className="text-[13px] text-[var(--accent)] underline">O‘zgartirish</button></div><dl className="mt-4 space-y-3">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-5 text-[14px]"><dt className="text-[var(--muted)]">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl></div>;
}
