"use client";

import { isTravelDate, travelToday } from "@/services/travelDate";

import { imageBackground } from "@/features/catalog/image-source";

import { tourImage } from "@/features/layout/travelPresentation";

import { useDemoAuth } from "@/context/DemoAuthContext";
import { api } from "@/services/api/backend";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { peopleCount, txt, type Lang } from "@/i18n/text";

type Props = { tour?: Tour };
type Step = 0 | 1 | 2 | 3;
type Field = "date" | "travelers" | "firstName" | "lastName" | "email" | "phone";
type Errors = Partial<Record<Field, string>>;

function stepCopy(lang: Lang) {
  return [
    { title: txt(lang, "Sayohat ma’lumotlari", "Данные поездки", "Trip details"), note: txt(lang, "Sana va sayohatchilar", "Дата и путешественники", "Date and travelers"), icon: CalendarDays },
    { title: txt(lang, "Yo‘lovchi ma’lumotlari", "Данные пассажира", "Traveler details"), note: txt(lang, "Bog‘lanish ma’lumotlari", "Контактные данные", "Contact details"), icon: UserRound },
    { title: txt(lang, "Tekshirish", "Проверка", "Review"), note: txt(lang, "Ma’lumotlarni ko‘rish", "Просмотр данных", "Check the details"), icon: CheckCircle2 },
  ];
}

function validDate(value: string) {
  return isTravelDate(value) && value >= travelToday();
}

function displayDate(value: string, lang: Lang) {
  if (!value) return txt(lang, "Tanlanmagan", "Не выбрана", "Not selected");
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function money(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}

export default function BookingPageContent({ tour: source }: Props) {
  const lang = useLang();
  const { profile } = useDemoAuth();
  const requestKey = useRef<string | null>(null);
  const submitting = useRef(false);
  const [submissionError, setSubmissionError] = useState("");
  const [busy, setBusy] = useState(false);
  const tour = source ? localizeTour(source, lang) : undefined;
  const [step, setStep] = useState<Step>(0);
  const previousStep = useRef(step);
  const flowRef = useRef<HTMLElement>(null);
  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const previousErrors = useRef<Errors>({});

  useEffect(() => {
    const stepChanged = previousStep.current !== step;
    previousStep.current = step;
    const hasNewError = Object.entries(errors).some(([field, message]) => message && message !== previousErrors.current[field as Field]);
    previousErrors.current = errors;
    if ((!stepChanged && !hasNewError) || !window.matchMedia("(max-width: 1050px)").matches) return;
    const target = (hasNewError ? flowRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') : flowRef.current?.querySelector<HTMLElement>(".cp-checkout-layout")) ?? flowRef.current;
    target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    target?.focus({ preventScroll: true });
  }, [step, errors]);

  function validateTravel() {
    const next: Errors = {};
    if (!date) next.date = txt(lang, "Afzal ko‘rgan sanangizni tanlang.", "Выберите предпочтительную дату.", "Choose your preferred date.");
    else if (!validDate(date)) next.date = txt(lang, "Bugungi yoki keyingi haqiqiy sanani tanlang.", "Выберите сегодняшнюю или более позднюю дату.", "Choose today or a later valid date.");
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 5) next.travelers = txt(lang, "Sayohatchilar soni 1 dan 5 gacha bo‘lishi kerak.", "Количество путешественников должно быть от 1 до 5.", "The number of travelers must be from 1 to 5.");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateContact() {
    const next: Errors = {};
    if (!firstName.trim()) next.firstName = txt(lang, "Ismingizni kiriting.", "Введите имя.", "Enter your first name.");
    if (!lastName.trim()) next.lastName = txt(lang, "Familiyangizni kiriting.", "Введите фамилию.", "Enter your last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = txt(lang, "To‘g‘ri email manzilini kiriting.", "Введите корректный email.", "Enter a valid email address.");
    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone.trim()) || phone.replace(/\D/g, "").length < 7) next.phone = txt(lang, "To‘g‘ri telefon raqamini kiriting.", "Введите корректный номер телефона.", "Enter a valid phone number.");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function continueStep() {
    if (step === 0 && validateTravel()) setStep(1);
    if (step === 1 && validateContact()) setStep(2);
    if (step === 2) {
      if (!validateTravel()) { setStep(0); return; }
      if (!validateContact()) { setStep(1); return; }
      if (submitting.current || !tour) return;
      if (!profile) { setSubmissionError(txt(lang, "Avval hisobingizga kiring.", "Сначала войдите в аккаунт.", "Sign in first.")); return; }
      requestKey.current ??= crypto.randomUUID();
      submitting.current = true;
      setBusy(true);
      try {
        await api("bookings", "POST", { key: requestKey.current, tourSlug: tour.slug, departDate: date, travelers,
          contact: { name: firstName.trim() + " " + lastName.trim(), email: email.trim(), phone: phone.trim() } });
        setSubmissionError("");
        setStep(3);
      } catch { setSubmissionError(txt(lang, "So‘rov yuborilmadi. Qayta urinib ko‘ring.", "Заявку не удалось отправить. Повторите попытку.", "Could not submit the request. Try again.")); }
      finally { submitting.current = false; setBusy(false); }
    }
  }

  function clearError(field: Field) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  return (
    <main ref={flowRef} tabIndex={-1} className="cp-main pb-16">
      <section className="cp-hero relative h-[232px] overflow-hidden border-b border-[var(--line-gold)] text-white" style={tour ? { backgroundImage: imageBackground(tourImage(tour)), backgroundSize: "cover", backgroundPosition: "center 45%" } : undefined}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#121716] via-[#121716]/70 to-[#121716]/20" />
        <div className="cp-hero-inner relative mx-auto flex h-full w-[calc(100%-160px)] flex-col justify-center">
          <Link href="/destinations" className="mb-4 inline-flex w-fit items-center gap-2 text-[16px] font-semibold text-[#1F7071] hover:underline"><ArrowLeft size={18} /> {txt(lang, "Yo‘nalishga qaytish", "К направлению", "Back to the destination")}</Link>
          {tour && <p className="text-[13px] font-semibold uppercase tracking-[0.4em] text-[#1F7071]">{tour.country}</p>}
          <h1 className="font-serif text-[60px] leading-none">{tour ? tour.name : txt(lang, "Bron qilish", "Бронирование", "Booking")}</h1>
          {tour && <p className="mt-2 text-[23px] font-semibold">{txt(lang, "Bron qilish", "Бронирование", "Booking")}</p>}
          <p className="mt-1 text-[18px] text-[#D4F3F3]">{txt(lang, "Sayohatingizning barcha tafsilotlarini tanlang", "Выберите все детали вашей поездки", "Choose every detail of your trip")}</p>
        </div>
      </section>

      {!tour ? (
        <section className="cp-panel mx-auto mt-12 max-w-[720px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-8 py-12 text-center">
          <h2 className="text-[25px] font-semibold">{txt(lang, "Sayohat topilmadi", "Поездка не найдена", "Trip not found")}</h2>
          <p className="mt-3 text-[var(--muted)]">{txt(lang, "Bron qilish uchun yo‘nalishlar ro‘yxatidan mavjud sayohatni tanlang.", "Для бронирования выберите поездку из списка направлений.", "Choose an available trip from the destinations list to book.")}</p>
          <Link href="/destinations" className="gold-button mt-7 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-black">{txt(lang, "Yo‘nalishlarga qaytish", "К направлениям", "Back to destinations")} <ArrowRight size={18} /></Link>
        </section>
      ) : step === 3 ? (
        <section className="cp-panel mx-auto mt-16 max-w-[770px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] px-10 py-14 text-center">
          <CheckCircle2 size={56} className="mx-auto text-[var(--accent)]" />
          <h2 className="mt-5 text-[28px] font-semibold">{txt(lang, "Bron so‘rovi yuborildi", "Заявка на бронирование отправлена", "Booking request submitted")}</h2>
          <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "So‘rovni Bronlar sahifasida kuzating.", "Проверяйте статус в разделе бронирований.", "Track the request in My bookings.")}</p>
          <Link href="/destinations" className="gold-button mt-8 inline-flex items-center gap-2 rounded-lg px-7 py-3 font-semibold text-black">{txt(lang, "Turlarga qaytish", "К турам", "Back to tours")} <ArrowRight size={18} /></Link>
        </section>
      ) : (
        <div className="cp-wrap mx-auto w-[calc(100%-160px)]">
          <ol className="cp-booking-steps grid grid-cols-3 gap-5 py-5" aria-label={txt(lang, "Bron qilish bosqichlari", "Шаги бронирования", "Booking steps")}>
            {stepCopy(lang).map(({ title, note, icon: Icon }, index) => <li key={title} className="flex items-center gap-4 border-b border-[var(--line)] pb-5">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${index === step ? "bg-[var(--button-top)] text-[var(--on-button)]" : index < step ? "bg-[var(--selected)] text-[var(--accent)]" : "bg-[var(--input)] text-[var(--muted)]"}`}>{index < step ? <Check size={22} /> : <Icon size={21} />}</span>
              <span><strong className={`block text-[16px] ${index === step ? "text-[var(--foreground)]" : "text-[var(--secondary)]"}`}>{index + 1}. {title}</strong><small className="mt-1 block text-[14px] text-[var(--muted)]">{note}</small></span>
            </li>)}
          </ol>

          <div tabIndex={-1} className="grid grid-cols-[minmax(0,1fr)_480px] cp-checkout-layout items-start gap-12">
            <div className="pt-1">
              {step === 0 && <section aria-labelledby="travel-title">
                <div className="mb-6 flex items-start gap-4"><CalendarDays className="mt-1 text-[var(--accent)]" size={32} /><div><h2 id="travel-title" className="text-[25px] font-semibold">{txt(lang, "Sayohat ma’lumotlarini tanlang", "Выберите данные поездки", "Choose the trip details")}</h2><p className="mt-1 text-[16px] text-[var(--secondary)]">{txt(lang, "O‘zingizga qulay sanani va sayohatchilar sonini kiriting", "Укажите удобную дату и число путешественников", "Enter a convenient date and the number of travelers")}</p></div></div>
                <div className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-7">
                  <label htmlFor="preferred-date" className="block text-[17px] font-semibold">{txt(lang, "Afzal ko‘rgan sayohat sanasi", "Предпочтительная дата поездки", "Preferred travel date")} <span className="text-[var(--accent)]">*</span></label>
                  <p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, "Bu sana uchun joy mavjudligi tasdiqlanmagan.", "Наличие мест на эту дату не подтверждено.", "Availability for this date is not confirmed.")}</p>
                  <input id="preferred-date" type="date" value={date} min={travelToday()} onChange={(event) => { setDate(event.target.value); clearError("date"); }} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "date-error" : undefined} className="cp-input mt-4 h-[52px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[17px] text-[var(--foreground)] outline-none focus:border-[var(--accent)]" />
                  {errors.date && <p id="date-error" className="mt-2 text-[14px] text-[var(--booking-error)]">{errors.date}</p>}
                </div>
                <div className="cp-panel mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-7">
                  <h3 className="flex items-center gap-3 text-[19px] font-semibold"><Users size={23} className="text-[var(--accent)]" /> {txt(lang, "Sayohatchilar soni", "Число путешественников", "Number of travelers")} <span className="text-[var(--accent)]">*</span></h3>
                  <p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, "Bir jarayonda 1–5 kishi uchun hisoblang.", "В одном процессе считается от 1 до 5 человек.", "One flow covers 1–5 people.")}</p>
                  <div className="cp-inset mt-5 flex w-[190px] items-center justify-between rounded-lg border border-[var(--line-gold)] bg-[var(--input)] p-1">
                    <button type="button" aria-label={txt(lang, "Sayohatchilar sonini kamaytirish", "Уменьшить число путешественников", "Decrease travelers")} disabled={travelers <= 1} onClick={() => { setTravelers(travelers - 1); clearError("travelers"); }} className="cp-action flex h-10 w-10 items-center justify-center rounded-md hover:bg-[var(--hover)] disabled:opacity-40"><Minus size={18} /></button>
                    <output aria-live="polite" className="text-[20px] font-semibold">{travelers}</output>
                    <button type="button" aria-label={txt(lang, "Sayohatchilar sonini oshirish", "Увеличить число путешественников", "Increase travelers")} disabled={travelers >= 5} onClick={() => { setTravelers(travelers + 1); clearError("travelers"); }} className="cp-action flex h-10 w-10 items-center justify-center rounded-md hover:bg-[var(--hover)] disabled:opacity-40"><Plus size={18} /></button>
                  </div>
                  {errors.travelers && <p className="mt-2 text-[14px] text-[var(--booking-error)]">{errors.travelers}</p>}
                </div>
              </section>}

              {step === 1 && <section aria-labelledby="contact-title">
                <div className="mb-6 flex items-start gap-4"><UserRound className="mt-1 text-[var(--accent)]" size={32} /><div><h2 id="contact-title" className="text-[25px] font-semibold">{txt(lang, "Yo‘lovchi ma’lumotlari", "Данные пассажира", "Traveler details")}</h2><p className="mt-1 text-[16px] text-[var(--secondary)]">{txt(lang, "Bog‘lanish uchun asosiy ma’lumotlarni kiriting", "Введите основные контактные данные", "Enter the main contact details")}</p></div></div>
                <div className="cp-panel grid grid-cols-2 gap-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-7">
                  <ContactField id="first-name" label={txt(lang, "Ism", "Имя", "First name")} value={firstName} onChange={(value) => { setFirstName(value); clearError("firstName"); }} error={errors.firstName} autoComplete="given-name" />
                  <ContactField id="last-name" label={txt(lang, "Familiya", "Фамилия", "Last name")} value={lastName} onChange={(value) => { setLastName(value); clearError("lastName"); }} error={errors.lastName} autoComplete="family-name" />
                  <ContactField id="email" label="Email" value={email} onChange={(value) => { setEmail(value); clearError("email"); }} error={errors.email} type="email" autoComplete="email" />
                  <ContactField id="phone" label={txt(lang, "Telefon", "Телефон", "Phone")} value={phone} onChange={(value) => { setPhone(value); clearError("phone"); }} error={errors.phone} type="tel" autoComplete="tel" />
                </div>
                <p className="mt-3 text-[14px] text-[var(--muted)]">{txt(lang, "Bu ma’lumotlar bron so‘roviga qo‘shiladi.", "Эти данные будут добавлены к заявке.", "These details will be attached to your request.")}</p>
              </section>}

              {step === 2 && <section aria-labelledby="review-title">
                <div className="mb-6 flex items-start gap-4"><CheckCircle2 className="mt-1 text-[var(--accent)]" size={32} /><h2 id="review-title" className="text-[25px] font-semibold">{txt(lang, "Ma’lumotlarni tekshiring", "Проверьте данные", "Review the details")}</h2></div>
                <div className="space-y-4">
                  <ReviewCard title={txt(lang, "Sayohat ma’lumotlari", "Данные поездки", "Trip details")} editLabel={txt(lang, "O‘zgartirish", "Изменить", "Edit")} onEdit={() => setStep(0)} rows={[[txt(lang, "Yo‘nalish", "Направление", "Destination"), `${tour.name}, ${tour.country}`], [txt(lang, "Afzal ko‘rgan sana", "Предпочтительная дата", "Preferred date"), displayDate(date, lang)], [txt(lang, "Sayohatchilar", "Путешественники", "Travelers"), peopleCount(lang, travelers)]]} />
                  <ReviewCard title={txt(lang, "Yo‘lovchi ma’lumotlari", "Данные пассажира", "Traveler details")} editLabel={txt(lang, "O‘zgartirish", "Изменить", "Edit")} onEdit={() => setStep(1)} rows={[[txt(lang, "Ism va familiya", "Имя и фамилия", "First and last name"), `${firstName.trim()} ${lastName.trim()}`], ["Email", email.trim()], [txt(lang, "Telefon", "Телефон", "Phone"), phone.trim()]]} />
                </div>
                <p className="mt-5 rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-4 text-[15px] text-[var(--secondary)]">{txt(lang, "So‘rovni Luxury Trip ko‘rib chiqadi. To‘lov talab qilinmaydi.", "Заявку рассмотрит Luxury Trip. Оплата не требуется.", "Luxury Trip will review the request. No payment is required.")}</p>
              </section>}
            </div>

            <aside aria-label={txt(lang, "Tanlangan sayohat va narx", "Выбранная поездка и цена", "Selected trip and price")} className="cp-booking-summary space-y-3">
              <div className="cp-panel flex h-[126px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                <div role="img" aria-label={txt(lang, `${tour.name} manzarasi`, `Вид ${tour.name}`, `${tour.name} view`)} className="w-[44%] shrink-0 bg-cover bg-center" style={{ backgroundImage: imageBackground(tourImage(tour)) }} />
                <div className="flex min-w-0 flex-col justify-center px-4"><h2 className="text-[25px] font-semibold">{tour.name}</h2><p className="mt-1 text-[15px] text-[var(--secondary)]">{tour.flag} {tour.country}</p><p className="mt-2 flex items-center gap-1.5 text-[14px] text-[var(--muted)]"><CalendarDays size={15} className="text-[var(--accent)]" /> {tour.duration}</p></div>
              </div>
              <div className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-1">
                <SummaryRow icon={<MapPin size={20} />} label={txt(lang, "Yo‘nalish", "Направление", "Destination")} value={tour.name} />
                <SummaryRow icon={<CalendarDays size={20} />} label={txt(lang, "Afzal sana", "Предпочтительная дата", "Preferred date")} value={displayDate(date, lang)} />
                <SummaryRow icon={<Users size={20} />} label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} last />
              </div>
              <div className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-5">
                <h2 className="text-[20px] font-semibold">{txt(lang, "Umumiy narx", "Общая цена", "Total price")}</h2>
                <p className="mt-2 text-[15px] text-[var(--secondary)]">{money(tour.price)} {txt(lang, "/ kishi", "/ чел.", "/ person")} × {peopleCount(lang, travelers)}</p>
                <p aria-live="polite" className="mt-2 text-[36px] font-bold leading-none text-[var(--accent)]">{money(tour.price * travelers)}</p>
                <p className="mt-2 text-[13px] text-[var(--muted)]">{txt(lang, "Tur narxi asosidagi hisob. Qo‘shimcha xarajatlar kiritilmagan.", "Расчёт по цене тура. Дополнительные расходы не включены.", "Calculated from the tour price. Extra costs are not included.")}</p>
                {submissionError && <p role="alert" className="mt-3">{submissionError} {!profile && <Link href="/login">{txt(lang, "Kirish", "Войти", "Sign in")}</Link>}</p>}
                <div className="checkout-action">
                  <strong className="mobile-checkout-total">{money(tour.price * travelers)}</strong>
                  <button type="button" disabled={busy} onClick={() => void continueStep()} className="cp-action gold-button mt-5 flex h-[48px] w-full items-center justify-center gap-3 rounded-lg text-[16px] font-semibold text-black">{step === 2 ? txt(lang, "So‘rov yuborish", "Отправить заявку", "Send request") : txt(lang, "Davom etish", "Продолжить", "Continue")} <ArrowRight size={19} /></button>
                </div>
              </div>
              {step > 0 && <button type="button" onClick={() => { setErrors({}); setStep((step - 1) as Step); }} className="cp-action inline-flex items-center gap-2 px-1 py-2 text-[15px] text-[var(--accent)] hover:underline"><ArrowLeft size={17} /> {txt(lang, "Oldingi bosqichga qaytish", "Вернуться к предыдущему шагу", "Back to the previous step")}</button>}
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}

function ContactField({ id, label, value, onChange, error, type = "text", autoComplete }: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; type?: string; autoComplete: string }) {
  return <div><label htmlFor={id} className="block text-[16px] font-semibold">{label} <span className="text-[var(--accent)]">*</span></label><input id={id} type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="cp-input mt-2 h-[48px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[16px] text-[var(--foreground)] outline-none focus:border-[var(--accent)]" />{error && <p id={`${id}-error`} className="mt-2 text-[14px] text-[var(--booking-error)]">{error}</p>}</div>;
}

function SummaryRow({ icon, label, value, last = false }: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return <div className={`flex min-h-[59px] items-center justify-between gap-3 text-[15px] ${last ? "" : "border-b border-[var(--line-soft)]"}`}><span className="flex items-center gap-3 text-[var(--secondary)]"><span className="text-[var(--accent)]">{icon}</span>{label}</span><strong className="text-right font-medium">{value}</strong></div>;
}

function ReviewCard({ title, rows, onEdit, editLabel }: { title: string; rows: [string, string][]; onEdit: () => void; editLabel: string }) {
  return <div className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6"><div className="flex items-center justify-between"><h3 className="text-[19px] font-semibold">{title}</h3><button type="button" onClick={onEdit} className="cp-action text-[15px] text-[var(--accent)] underline">{editLabel}</button></div><dl className="mt-4 space-y-3">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-5 text-[16px]"><dt className="text-[var(--muted)]">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl></div>;
}
