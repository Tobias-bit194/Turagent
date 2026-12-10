"use client";

import Link from "next/link";
import { useTours } from "@/context/CatalogContext";
import { localizeTour } from "@/i18n/content";
import { useRef, useState } from "react";
import { CalendarDays, Check, ClipboardList, Compass, Minus, Plus, Send, Users } from "lucide-react";

import { useCustomTours } from "@/context/CustomTourContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { isTravelDate, travelToday } from "@/services/travelDate";
import { peopleCount, txt, type Lang } from "@/i18n/text";
import { budgetIds, serviceIds, starIds, styleIds, type BudgetId, type CustomTourRequest, type ServiceId, type StarId, type StyleId } from "@/types/customTour";

type Errors = Partial<Record<"destination" | "startDate" | "endDate" | "services" | "contactName" | "contactEmail" | "contactPhone", string>>;

function formatWhen(value: string, lang: Lang) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "uz-UZ", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function serviceLabel(id: ServiceId, lang: Lang) {
  const labels: Record<ServiceId, [string, string, string]> = {
    flight: ["Parvoz", "Перелёт", "Flight"],
    hotel: ["Mehmonxona", "Отель", "Hotel"],
    transfer: ["Transfer", "Трансфер", "Transfer"],
    meals: ["Ovqatlanish", "Питание", "Meals"],
    excursions: ["Ekskursiyalar", "Экскурсии", "Excursions"],
    guide: ["Gid", "Гид", "Guide"],
    visa: ["Viza yordami", "Помощь с визой", "Visa help"],
    insurance: ["Sug‘urta", "Страховка", "Insurance"],
  };
  return txt(lang, ...labels[id]);
}

function styleLabel(id: StyleId, lang: Lang) {
  const labels: Record<StyleId, [string, string, string]> = {
    leisure: ["Dam olish", "Отдых", "Leisure"],
    city: ["Shahar", "Город", "City"],
    culture: ["Madaniy", "Культура", "Culture"],
    extreme: ["Ekstremal", "Экстрим", "Adventure"],
    cruise: ["Kruiz", "Круиз", "Cruise"],
  };
  return txt(lang, ...labels[id]);
}

function starLabel(id: StarId, lang: Lang) {
  if (id === "any") return txt(lang, "Farqi yo‘q", "Любой", "Any");
  return txt(lang, `${id} yulduz`, `${id} звезды`, `${id} stars`);
}

function budgetLabel(id: BudgetId, lang: Lang) {
  const labels: Record<BudgetId, [string, string, string]> = {
    "1000": ["$1 000 gacha", "до $1 000", "Up to $1,000"],
    "2500": ["$1 000 – $2 500", "$1 000 – $2 500", "$1,000 – $2,500"],
    "5000": ["$2 500 – $5 000", "$2 500 – $5 000", "$2,500 – $5,000"],
    over: ["$5 000 dan yuqori", "выше $5 000", "Over $5,000"],
  };
  return txt(lang, ...labels[id]);
}

export default function CustomTourPageContent() {
  const { tours } = useTours();
  const lang = useLang();
  const { profile, isSignedIn } = useDemoAuth();
  const { requests, ready, error: requestsError, submitRequest } = useCustomTours();
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [style, setStyle] = useState<StyleId>("leisure");
  const [stars, setStars] = useState<StarId>("5");
  const [budget, setBudget] = useState<BudgetId>("2500");
  const [services, setServices] = useState<ServiceId[]>(["flight", "hotel"]);
  const [notes, setNotes] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<"saved" | "sign-in" | "error" | null>(null);

  const contactName = name ?? (isSignedIn && profile ? `${profile.firstName} ${profile.lastName}` : "");
  const contactEmail = email ?? (isSignedIn && profile ? profile.email : "");
  const contactPhone = phone ?? (isSignedIn && profile ? profile.phone : "");

  function toggleService(id: ServiceId) {
    setServices((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setErrors((current) => ({ ...current, services: undefined }));
  }

  const requestKey = useRef<string | null>(null);
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (sending.current) return;
    const next: Errors = {};
    if (!destination.trim()) next.destination = txt(lang, "Qayerga borishni yozing.", "Напишите, куда хотите поехать.", "Enter where you want to go.");
    if (!isTravelDate(startDate) || startDate < travelToday()) next.startDate = txt(lang, "Bugungi yoki keyingi boshlanish sanasini tanlang.", "Выберите сегодняшнюю или более позднюю дату начала.", "Choose today or a later start date.");
    if (!isTravelDate(endDate) || (startDate && endDate < startDate)) next.endDate = txt(lang, "Tugash sanasi boshlanishdan oldin bo‘lmasin.", "Дата окончания не может быть раньше начала.", "The end date cannot be before the start date.");
    if (services.length === 0) next.services = txt(lang, "Kamida bitta xizmatni tanlang.", "Выберите хотя бы одну услугу.", "Choose at least one service.");
    if (!contactName.trim()) next.contactName = txt(lang, "Ismingizni kiriting.", "Введите имя.", "Enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) next.contactEmail = txt(lang, "To‘g‘ri email manzilini kiriting.", "Введите корректный email.", "Enter a valid email address.");
    if (!/^\+?[0-9\s()-]{7,20}$/.test(contactPhone.trim()) || contactPhone.replace(/\D/g, "").length < 7) next.contactPhone = txt(lang, "To‘g‘ri telefon raqamini kiriting.", "Введите корректный номер телефона.", "Enter a valid phone number.");
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (!isSignedIn) { setNotice("sign-in"); return; }
    sending.current = true;
    setBusy(true);
    requestKey.current ??= crypto.randomUUID();
    const saved = await submitRequest({
      destination: destination.trim(),
      startDate,
      endDate,
      travelers,
      style,
      stars,
      budget,
      services,
      notes: notes.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
    }, requestKey.current);
    setBusy(false);
    sending.current = false;
    setNotice(saved ? "saved" : "error");
    if (saved) {
      requestKey.current = null;
      setDestination("");
      setStartDate("");
      setEndDate("");
      setNotes("");
      setErrors({});
    }
  }

  return (
    <main className="cp-main pb-16">
      <section className="cp-hero relative h-[210px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/home/flight.webp')" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121716] via-[#121716]/75 to-[#121716]/25" />
        <div className="cp-hero-inner relative mx-auto flex h-full w-[calc(100%-120px)] flex-col justify-center">
          <p className="text-[12px] font-semibold tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[62px] leading-none"><span className="text-[#1F7071]">{txt(lang, "O‘z", "Свой", "Your")}</span> {txt(lang, "turingiz", "тур", "own tour")}</h1>
          <p className="mt-2 max-w-[720px] text-[20px] text-[#FFFFFF]">{txt(lang, "Tayyor takliflardan tashqari yo‘nalish, sana va kerakli xizmatlarni o‘zingiz tanlang. So‘rov adminga ko‘rsatiladi.", "Кроме готовых предложений выберите направление, даты и нужные услуги. Запрос увидит администратор.", "Besides ready-made offers, choose the destination, dates, and services you need. An administrator will see the request.")}</p>
        </div>
      </section>

      <div className="cp-wrap mx-auto mt-6 grid w-[calc(100%-120px)] grid-cols-[minmax(0,1fr)_380px] cp-custom-layout items-start gap-6">
        <div className="space-y-4">
          <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="flex items-center gap-3 text-[22px] font-semibold"><Compass className="text-[var(--accent)]" size={22} />{txt(lang, "Yo‘nalish va sanalar", "Направление и даты", "Destination and dates")}</h2>
            <label htmlFor="custom-destination" className="mt-5 block text-[16px] font-semibold">{txt(lang, "Qayerga bormoqchisiz?", "Куда хотите поехать?", "Where do you want to go?")} <span className="text-[var(--accent)]">*</span></label>
            <datalist id="custom-destinations">{tours.map((tour) => { const view = localizeTour(tour, lang); return <option key={tour.slug} value={`${view.name}, ${view.country}`} />; })}</datalist>
            <input list="custom-destinations" id="custom-destination" value={destination} onChange={(event) => { setDestination(event.target.value); setErrors((current) => ({ ...current, destination: undefined })); }} placeholder={txt(lang, "Masalan: Parij, Maldiv yoki o‘z shahringiz", "Например: Париж, Мальдивы или свой город", "For example: Paris, the Maldives, or your own city")} className="cp-input mt-2 h-[48px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[16px] outline-none focus:border-[var(--accent)]" />
            {errors.destination && <p className="mt-2 text-[14px] text-red-500">{errors.destination}</p>}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="custom-start" className="block text-[16px] font-semibold">{txt(lang, "Boshlanish", "Начало", "Start")} <span className="text-[var(--accent)]">*</span></label>
                <input id="custom-start" type="date" min={travelToday()} value={startDate} onChange={(event) => { setStartDate(event.target.value); setErrors((current) => ({ ...current, startDate: undefined })); }} className="cp-input mt-2 h-[48px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[16px] outline-none focus:border-[var(--accent)]" />
                {errors.startDate && <p className="mt-2 text-[14px] text-red-500">{errors.startDate}</p>}
              </div>
              <div>
                <label htmlFor="custom-end" className="block text-[16px] font-semibold">{txt(lang, "Tugash", "Окончание", "End")} <span className="text-[var(--accent)]">*</span></label>
                <input id="custom-end" type="date" min={startDate || travelToday()} value={endDate} onChange={(event) => { setEndDate(event.target.value); setErrors((current) => ({ ...current, endDate: undefined })); }} className="cp-input mt-2 h-[48px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 text-[16px] outline-none focus:border-[var(--accent)]" />
                {errors.endDate && <p className="mt-2 text-[14px] text-red-500">{errors.endDate}</p>}
              </div>
            </div>
            <div className="cp-panel cp-inset mt-5 flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] px-4 py-3">
              <span className="flex items-center gap-2 text-[16px] font-semibold"><Users size={18} className="text-[var(--accent)]" />{txt(lang, "Sayohatchilar", "Путешественники", "Travelers")}</span>
              <div className="flex items-center gap-3">
                <button type="button" aria-label={txt(lang, "Kamaytirish", "Уменьшить", "Decrease")} disabled={travelers <= 1} onClick={() => setTravelers(travelers - 1)} className="cp-action flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line)] hover:bg-[var(--hover)] disabled:opacity-40"><Minus size={16} /></button>
                <output className="min-w-6 text-center font-semibold">{travelers}</output>
                <button type="button" aria-label={txt(lang, "Oshirish", "Увеличить", "Increase")} disabled={travelers >= 12} onClick={() => setTravelers(travelers + 1)} className="cp-action flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line)] hover:bg-[var(--hover)] disabled:opacity-40"><Plus size={16} /></button>
              </div>
            </div>
          </section>

          <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="text-[22px] font-semibold">{txt(lang, "O‘zingiz tanlaysiz", "Вы выбираете сами", "You choose")}</h2>
            <p className="mt-1 text-[15px] text-[var(--muted)]">{txt(lang, "Tur uslubi, mehmonxona, byudjet va kerakli xizmatlar.", "Стиль тура, отель, бюджет и нужные услуги.", "Trip style, hotel, budget, and the services you need.")}</p>
            <p className="mt-4 text-[15px] font-semibold">{txt(lang, "Tur uslubi", "Стиль тура", "Trip style")}</p>
            <div className="mt-2 flex flex-wrap gap-2">{styleIds.map((id) => <Choice key={id} pressed={style === id} onClick={() => setStyle(id)} label={styleLabel(id, lang)} />)}</div>
            <p className="mt-4 text-[15px] font-semibold">{txt(lang, "Mehmonxona", "Отель", "Hotel")}</p>
            <div className="mt-2 flex flex-wrap gap-2">{starIds.map((id) => <Choice key={id} pressed={stars === id} onClick={() => setStars(id)} label={starLabel(id, lang)} />)}</div>
            <p className="mt-4 text-[15px] font-semibold">{txt(lang, "Byudjet, bir kishi uchun taxmin", "Бюджет, ориентир на человека", "Budget, a guide per person")}</p>
            <div className="mt-2 flex flex-wrap gap-2">{budgetIds.map((id) => <Choice key={id} pressed={budget === id} onClick={() => setBudget(id)} label={budgetLabel(id, lang)} />)}</div>
            <p className="mt-4 text-[15px] font-semibold">{txt(lang, "Kerakli xizmatlar", "Нужные услуги", "Services you need")} <span className="text-[var(--accent)]">*</span></p>
            <div className="mt-2 flex flex-wrap gap-2">{serviceIds.map((id) => <Choice key={id} pressed={services.includes(id)} onClick={() => toggleService(id)} label={serviceLabel(id, lang)} />)}</div>
            {errors.services && <p className="mt-2 text-[14px] text-red-500">{errors.services}</p>}
            <label htmlFor="custom-notes" className="mt-4 block text-[15px] font-semibold">{txt(lang, "Qo‘shimcha istaklar", "Дополнительные пожелания", "Extra wishes")}</label>
            <textarea id="custom-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={txt(lang, "Masalan: bolalar uchun xona, dengiz manzarasi, sokin jadval", "Например: номер для детей, вид на море, спокойный график", "For example: a room for children, a sea view, a quiet schedule")} className="cp-input mt-2 h-[88px] w-full resize-none rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 py-3 text-[16px] outline-none focus:border-[var(--accent)]" />
          </section>

          <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="text-[22px] font-semibold">{txt(lang, "Bog‘lanish", "Контакты", "Contact")}</h2>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <Field id="custom-name" label={txt(lang, "Ism", "Имя", "Name")} value={contactName} error={errors.contactName} onChange={(value) => { setName(value); setErrors((current) => ({ ...current, contactName: undefined })); }} />
              <Field id="custom-email" label="Email" value={contactEmail} error={errors.contactEmail} onChange={(value) => { setEmail(value); setErrors((current) => ({ ...current, contactEmail: undefined })); }} type="email" />
              <Field id="custom-phone" label={txt(lang, "Telefon", "Телефон", "Phone")} value={contactPhone} error={errors.contactPhone} onChange={(value) => { setPhone(value); setErrors((current) => ({ ...current, contactPhone: undefined })); }} type="tel" />
            </div>
            <button type="button" disabled={busy} onClick={() => void submit()} className="cp-action gold-button mt-4 flex h-[48px] items-center gap-2 rounded-lg px-6 text-[16px] font-semibold text-black"><Send size={16} />{txt(lang, "Adminga so‘rov yuborish", "Отправить запрос администратору", "Send the request to the administrator")}</button>
            {notice === "saved" && <p className="mt-3 text-[15px] text-[var(--accent)]">{txt(lang, "So‘rov saqlandi. Javob shu sahifadagi ro‘yxatda paydo bo‘ladi.", "Запрос сохранён. Ответ появится в списке на этой странице.", "The request is saved. The reply will appear in the list on this page.")}</p>}
            {notice === "sign-in" && <p role="status" className="mt-3 text-[var(--muted)]">{txt(lang, "So‘rov yuborish uchun hisobingizga kiring.", "Войдите в аккаунт, чтобы отправить заявку.", "Sign in to submit your request.")}</p>}
            {notice === "error" && <p role="alert" className="mt-3 text-[var(--booking-error)]">{txt(lang, "So‘rov yuborilmadi. Qayta urinib ko‘ring.", "Не удалось отправить заявку. Попробуйте ещё раз.", "Could not submit the request. Please try again.")}</p>}
          </section>
        </div>

        <aside className="cp-panel cp-custom-summary sticky top-4 rounded-xl border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-5">
          <h2 className="text-[20px] font-semibold">{txt(lang, "Tanlovingiz", "Ваш выбор", "Your selection")}</h2>
          <dl className="mt-4 space-y-3 text-[15px]">
            <Row label={txt(lang, "Yo‘nalish", "Направление", "Destination")} value={destination.trim() || "—"} />
            <Row label={txt(lang, "Sanalar", "Даты", "Dates")} value={startDate && endDate ? `${startDate} – ${endDate}` : "—"} />
            <Row label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} />
            <Row label={txt(lang, "Uslub", "Стиль", "Style")} value={styleLabel(style, lang)} />
            <Row label={txt(lang, "Mehmonxona", "Отель", "Hotel")} value={starLabel(stars, lang)} />
            <Row label={txt(lang, "Byudjet", "Бюджет", "Budget")} value={budgetLabel(budget, lang)} />
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">{services.map((id) => <span key={id} className="rounded-full border border-[var(--line-gold)] px-3 py-1 text-[13px] text-[var(--accent)]">{serviceLabel(id, lang)}</span>)}</div>
          <p className="mt-4 text-[14px] text-[var(--muted)]">{txt(lang, "Byudjet miqdori so‘rovda istak sifatida ko‘rsatiladi.", "Выбранный бюджет передаётся в заявке как пожелание.", "Your selected budget is shared as a preference.")}</p>
        </aside>
      </div>

      <section id="my-requests" className="cp-wrap mt-8 scroll-mt-5" aria-labelledby="my-requests-title">
        <h2 id="my-requests-title" className="text-[26px]">{txt(lang, "Yuborilgan so‘rovlar", "Отправленные заявки", "Sent requests")}</h2>
        {!ready ? <p role="status" className="mt-4 text-[var(--muted)]">{txt(lang, "So‘rovlar yuklanmoqda…", "Заявки загружаются…", "Loading requests…")}</p> : requestsError ? (
          <p role="alert" className="cp-panel mt-4 p-6 text-[var(--booking-error)]">{txt(lang, "So‘rovlar yuklanmadi. Sahifani yangilab ko‘ring.", "Не удалось загрузить заявки. Обновите страницу.", "Could not load your requests. Refresh the page to try again.")}</p>
        ) : requests.length === 0 ? (
          <div className="cp-panel mt-4 flex flex-col items-center gap-3 p-8 text-center">
            <ClipboardList size={30} className="text-[var(--accent)]" aria-hidden="true" />
            <h3 className="text-lg">{isSignedIn ? txt(lang, "Hali so‘rov yo‘q", "Заявок пока нет", "No requests yet") : txt(lang, "Shaxsiy so‘rovlar", "Личные заявки", "Your requests")}</h3>
            {isSignedIn ? <p className="text-[var(--muted)]">{txt(lang, "Birinchi so‘rovingizni yuborish uchun yuqoridagi shaklni to‘ldiring.", "Заполните форму выше, чтобы отправить первую заявку.", "Fill in the form above to send your first request.")}</p> : (
              <Link href="/login" className="cp-action inline-flex items-center font-semibold">{txt(lang, "So‘rovlarni ko‘rish uchun kiring", "Войдите, чтобы посмотреть заявки", "Sign in to view your requests")}</Link>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-3">{requests.map((request) => <RequestCard key={request.id} request={request} lang={lang} />)}</div>
        )}
      </section>
    </main>
  );
}

function Choice({ pressed, onClick, label }: { pressed: boolean; onClick: () => void; label: string }) {
  return <button type="button" aria-pressed={pressed} onClick={onClick} className="cp-action flex items-center gap-2">{pressed && <Check size={14} aria-hidden="true" />}{label}</button>;
}

function Field({ id, label, value, onChange, error, type = "text" }: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; type?: string }) {
  return <div><label htmlFor={id} className="block text-[15px] font-semibold">{label} <span className="text-[var(--accent)]">*</span></label><input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="cp-input mt-2 h-[46px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[15px] outline-none focus:border-[var(--accent)]" />{error && <p className="mt-1 text-[14px] text-red-500">{error}</p>}</div>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 border-b border-[var(--line-soft)] pb-2"><dt className="text-[var(--muted)]">{label}</dt><dd className="text-right font-medium">{value}</dd></div>;
}

function RequestCard({ request, lang }: { request: CustomTourRequest; lang: Lang }) {
  const status = request.status === "closed" ? txt(lang, "Yopilgan", "Закрыта", "Closed")
    : request.status === "answered" ? txt(lang, "Javob bor", "Есть ответ", "Replied")
    : request.status === "in_progress" ? txt(lang, "Ko‘rib chiqilmoqda", "На рассмотрении", "In review")
    : txt(lang, "Ko‘rib chiqish kutilmoqda", "Ожидает рассмотрения", "Awaiting review");
  return (
    <article className="cp-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 wrap-anywhere">
          <p className="text-[14px] text-[var(--muted)]">{request.id} · {formatWhen(request.createdAt, lang)}</p>
          <h3 className="mt-1 text-[22px] font-semibold">{request.destination}</h3>
          <p className="mt-1 flex items-center gap-2 text-[15px] text-[var(--secondary)]"><CalendarDays size={15} className="text-[var(--accent)]" />{request.startDate} – {request.endDate} · {peopleCount(lang, request.travelers)}</p>
        </div>
        <span className="cp-status font-semibold">{status}</span>
      </div>
      <p className="mt-3 text-[15px] text-[var(--secondary)]">{styleLabel(request.style, lang)} · {starLabel(request.stars, lang)} · {budgetLabel(request.budget, lang)}</p>
      <ul className="mt-3 flex flex-wrap gap-2">{request.services.map((id) => <li key={id} className="rounded-full bg-[var(--input)] px-3 py-1 text-[13px] text-[var(--muted)]">{serviceLabel(id, lang)}</li>)}</ul>
      {request.notes && <p className="mt-3 wrap-anywhere text-[15px] text-[var(--secondary)]">{request.notes}</p>}
      <div className="cp-inset mt-4 p-4">
        <p className="text-[14px] font-semibold text-[var(--accent)]">{txt(lang, "Luxury Trip javobi", "Ответ Luxury Trip", "Luxury Trip reply")}</p>
        <p className="mt-2 wrap-anywhere whitespace-pre-wrap">{request.adminReply || txt(lang, "Hali javob yo‘q.", "Ответа пока нет.", "No reply yet.")}</p>
        {request.repliedAt && <p className="mt-2 text-[13px] text-[var(--muted)]">{formatWhen(request.repliedAt, lang)}</p>}
      </div>
    </article>
  );
}
