"use client";

import { customerText } from "@/i18n/customer";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight, CalendarDays, ChevronDown, ChevronUp, CircleHelp, CreditCard,
  FileText, Headset, Hotel, LifeBuoy, Mail, MapPin, MessageCircleMore,
  Plane, Search, Send, Settings, Star, UserRound, Phone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useBackendResource } from "@/context/useBackendResource";
import ThemedSelect from "@/features/layout/ThemedSelect";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { api } from "@/services/api/backend";
import type { Faq } from "@/types/faq";
import type { FaqCategory } from "@/types/faq";
import SupportChatModal from "./SupportChatModal";
import { useLang } from "@/context/LanguageContext";
import { localizeFaq } from "@/i18n/content";
import { txt } from "@/i18n/text";
import type { PageCopy } from "@/services/api/pageCopy";

type Category = FaqCategory | "all";
type FormValues = { name: string; email: string; subject: string; message: string };
type Field = keyof FormValues;

const categories: { id: Category; label: string; icon: LucideIcon }[] = [
  { id: "all", label: "Tez-tez so‘raladigan savollar", icon: CircleHelp },
  { id: "booking", label: "Bron qilish va to‘lov", icon: CreditCard },
  { id: "changes", label: "O‘zgartirish va bekor qilish", icon: CalendarDays },
  { id: "flights", label: "Parvoz va transferlar", icon: Plane },
  { id: "hotels", label: "Mehmonxonalar", icon: Hotel },
  { id: "documents", label: "Viza va hujjatlar", icon: FileText },
  { id: "special", label: "Maxsus xizmatlar", icon: Star },
  { id: "technical", label: "Texnik yordam", icon: Settings },
];

const contactCards: { label: string; status: string; icon: LucideIcon }[] = [
  { label: "Yordam chati", status: "Xabar yuborish", icon: MessageCircleMore },
  { label: "Telefon orqali", status: "Raqam e’lon qilinmagan", icon: Phone },
  { label: "Email orqali", status: "Manzil e’lon qilinmagan", icon: Mail },
  { label: "Ofis manzili", status: "Manzil e’lon qilinmagan", icon: MapPin },
];

const initialForm: FormValues = { name: "", email: "", subject: "", message: "" };

export default function HelpPageContent({ copy }: { copy: PageCopy }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [notice, setNotice] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  const lang = useLang();
  const { profile } = useDemoAuth();
  const faq = useBackendResource<Faq[]>("faq");
  const visibleFaqs = (faq.data ?? []).map((item) => localizeFaq(item, lang));
  const [sending, setSending] = useState(false);

  const normalizedQuery = query.trim().toLocaleLowerCase("uz");
  const shownFaqs = visibleFaqs.filter((item) =>
    (category === "all" || item.category === category) &&
    (!normalizedQuery || `${item.question} ${item.answer}`.toLocaleLowerCase("uz").includes(normalizedQuery))
  );

  function chooseCategory(nextCategory: Category) {
    setCategory(nextCategory);
    setOpenId(nextCategory === "all" ? visibleFaqs[0]?.id ?? null : null);
  }

  function updateField(field: Field, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Partial<Record<Field, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Ismingizni kiriting.";
    if (!form.email.trim()) nextErrors.email = "Email manzilingizni kiriting.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "To‘g‘ri email manzilini kiriting.";
    if (!form.subject) nextErrors.subject = "Mavzuni tanlang.";
    if (!form.message.trim()) nextErrors.message = "Xabaringizni yozing.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || sending) return;
    if (!profile) { setNotice(txt(lang, "Xabar yuborish uchun kiring.", "Войдите, чтобы отправить сообщение.", "Sign in to send a message.")); return; }
    setSending(true);
    try {
      await api("support", "POST", { subject: form.subject, body: form.message });
      setNotice(txt(lang, "Xabar yuborildi.", "Сообщение отправлено.", "Message sent."));
      setForm(initialForm);
    } catch { setNotice(txt(lang, "Xabar yuborilmadi.", "Сообщение не отправлено.", "Message could not be sent.")); }
    finally { setSending(false); }
  }

  return (
    <main className="cp-main pb-8">
      <section className="cp-hero help-hero relative h-[195px] overflow-hidden border-b border-[var(--line-gold)] bg-cover bg-center text-white" style={{ backgroundImage: "url('/images/home/flight.webp')" }}>
        <div className="help-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto flex h-full w-[calc(100%-84px)] flex-col justify-center">
          <p className="text-[13px] font-semibold tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[70px] leading-none text-[#1F7071]">{copy.hero || txt(lang, "Yordam", "Помощь", "Help")}</h1>
          {faq.error && <div role="alert" className="mt-2"><button type="button" onClick={faq.reload} className="cp-action gold-button inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-semibold">{txt(lang, "Savollarni qayta yuklash", "Повторить загрузку FAQ", "Retry loading FAQ")}</button></div>}
          <p className="mt-1 max-w-[430px] text-[22px] leading-[1.35] text-[#FFFFFF]">{copy.description || txt(lang, "Har doim siz bilan. Savollaringizga tez va qulay javob oling.", "Мы рядом. Получайте быстрые и удобные ответы на вопросы.", "We are here. Get quick, convenient answers to your questions.")}</p>
        </div>
      </section>

      <div className="cp-wrap mx-auto mt-6 grid w-[calc(100%-84px)] grid-cols-[44%_minmax(0,1fr)] cp-help-tools gap-2">
        <form onSubmit={(event) => { event.preventDefault(); document.getElementById("faq-results")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} role="search" className="relative z-10 flex h-[88px] items-center gap-2 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-4">
          <div className="cp-inset flex h-[54px] min-w-0 flex-1 items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 focus-within:border-[var(--accent)]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--selected)] text-[var(--accent)]"><Search size={21} /></span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={txt(lang, "Savollarni qidirish", "Поиск вопросов", "Search questions")} placeholder={txt(lang, "Savolingizni kiriting...", "Введите вопрос...", "Enter your question...")} className="cp-input w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-[var(--muted)]" />
          </div>
          <button type="submit" className="cp-action gold-button flex h-[54px] w-[132px] shrink-0 items-center justify-center gap-2 rounded-lg font-semibold text-black"><Search size={19} />{customerText(lang, "Qidirish")}</button>
        </form>

        <section aria-label={customerText(lang, "Aloqa usullari")} className="grid h-[88px] grid-cols-4 gap-2 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-3">
          {contactCards.map(({ label, status, icon: Icon }) => (
            <div key={customerText(lang, label)} className="cp-inset flex min-w-0 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] px-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--selected)] text-[var(--accent)]"><Icon size={23} /></span>
              <div className="min-w-0"><h2 className="text-[14px] font-semibold leading-tight">{customerText(lang, label)}</h2><p className="mt-1 break-words text-[12px] leading-tight text-[var(--muted)]">{Icon === Mail && copy.contact?.includes('@') ? copy.contact : customerText(lang, status)}</p></div>
            </div>
          ))}
        </section>
      </div>

      <div className="cp-wrap mx-auto mt-3 grid w-[calc(100%-84px)] grid-cols-[minmax(255px,320px)_minmax(380px,1fr)_minmax(390px,560px)] cp-help-layout items-start gap-6">
        <aside className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-2.5">
          <h2 className="flex items-center gap-4 border-b border-[var(--line-soft)] px-2 py-1.5 pb-3 text-[21px] font-semibold"><LifeBuoy size={29} className="text-[var(--accent)]" />{txt(lang, "Yordam markazi", "Центр помощи", "Help center")}</h2>
          <nav aria-label={customerText(lang, "Yordam toifalari")} className="mt-2 grid gap-0.5">
            {categories.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={category === id} onClick={() => chooseCategory(id)} className={`cp-action ${`flex h-[39px] items-center gap-4 rounded-lg px-3 text-left text-[15px] transition-colors ${category === id ? "border border-[var(--line-gold)] bg-[var(--selected)] text-[var(--accent)]" : "hover:bg-[var(--hover)] hover:text-[var(--accent)]"}`}`}>
                <Icon size={21} className="shrink-0" />{customerText(lang, label)}
              </button>
            ))}
          </nav>
          <div className="cp-panel mt-2 rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-4">
            <div className="flex items-center gap-3"><Headset size={36} className="text-[var(--accent)]" /><h3 className="text-[17px] font-semibold">{customerText(lang, "Hali ham savolingiz bormi?")}</h3></div>
            <button ref={chatButtonRef} type="button" onClick={() => setChatOpen(true)} className="cp-action gold-button mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-black">{customerText(lang, "Bizga yozing")} <ArrowRight size={16} /></button>
          </div>
        </aside>

        <section id="faq-results" className="min-w-0 scroll-mt-5" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="mt-1 text-[26px] font-semibold leading-tight">{customerText(lang, category === "all" ? "Tez-tez so‘raladigan savollar" : categories.find((item) => item.id === category)?.label)}</h2>
          <p className="mt-1 text-[18px] text-[var(--secondary)]">{customerText(lang, "Eng ko‘p so‘raladigan savollar va javoblar")}</p>
          <div className="mt-4 grid gap-2">
            {shownFaqs.length ? shownFaqs.map((faq) => {
              const expanded = openId === faq.id;
              return (
                <article key={faq.id} className={`cp-faq ${`overflow-hidden rounded-xl border bg-[var(--surface)] transition-colors ${expanded ? "border-[var(--line-gold)]" : "border-[var(--line)] hover:border-[var(--line-gold)]"}`}`}>
                  <button type="button" aria-expanded={expanded} aria-controls={`answer-${faq.id}`} onClick={() => setOpenId(expanded ? null : faq.id)} className="cp-action flex min-h-[45px] w-full items-center gap-3 px-3 text-left">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--selected)] text-[var(--accent)]"><CircleHelp size={23} /></span>
                    <span className="min-w-0 flex-1 font-serif text-[17px] font-semibold leading-snug">{faq.question}</span>
                    {expanded ? <ChevronUp size={18} className="shrink-0 text-[var(--accent)]" /> : <ChevronDown size={18} className="shrink-0" />}
                  </button>
                  <div id={`answer-${faq.id}`} data-open={expanded} className="help-answer" aria-hidden={!expanded}><div className="overflow-hidden"><p className="px-4 pb-4 pl-[64px] text-[15px] leading-[1.5] text-[var(--secondary)]">{faq.answer}</p></div></div>
                </article>
              );
            }) : <div className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6"><h3 className="font-semibold">{txt(lang, "Savolingiz topilmadi", "Вопрос не найден", "Question not found")}</h3><p className="mt-2 text-base text-[var(--secondary)]">{txt(lang, "Boshqa so‘z bilan qidiring yoki barcha savollarni ko‘ring.", "Поищите другим словом или посмотрите все вопросы.", "Try another word or view all questions.")}</p><button type="button" onClick={() => { setQuery(""); chooseCategory("all"); }} className="cp-action mt-4 text-base font-semibold text-[var(--accent)] underline">{txt(lang, "Barcha savollar", "Все вопросы", "All questions")}</button></div>}
          </div>
        </section>

        <aside className="grid gap-3">
          <section className="cp-photo-panel cp-hero help-consultation relative h-[195px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-cover bg-center" style={{ backgroundImage: "url('/images/home/dubai.webp')" }}>
            <div className="help-consultation-shade absolute inset-0" />
            <div className="relative flex h-full flex-col items-start justify-center px-5"><h2 className="font-serif text-[24px] font-semibold text-[var(--accent)]">{customerText(lang, "Shaxsiy maslahat kerakmi?")}</h2><p className="mt-2 max-w-[265px] text-[15px] leading-5 text-[var(--secondary)]">{customerText(lang, "Savolingiz bo‘lsa, murojaat shaklini ko‘rib chiqing.")}</p><a href="#support-form" className="gold-button mt-3 inline-flex h-10 items-center gap-3 rounded-lg px-6 text-[15px] font-semibold text-black">{customerText(lang, "Maslahat olish")} <ArrowRight size={17} /></a></div>
          </section>

          <section id="support-form" className="cp-panel scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="text-[21px] font-semibold">{txt(lang, "Bizga xabar yuboring", "Напишите нам", "Send us a message")}</h2>
            <form noValidate onSubmit={submitForm} className="mt-3 grid gap-2.5">
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor="help-name" className="sr-only">{customerText(lang, "Ismingiz")}</label><div className="cp-inset flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 focus-within:border-[var(--accent)]"><UserRound size={17} className="shrink-0 text-[var(--muted)]" /><input id="help-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "help-name-error" : undefined} placeholder={customerText(lang, "Ismingiz *")} className="cp-input w-full min-w-0 bg-transparent text-[14px] outline-none" /></div>{errors.name && <p id="help-name-error" className="mt-1 text-[13px] text-red-500">{customerText(lang, errors.name)}</p>}</div>
                <div><label htmlFor="help-email" className="sr-only">{customerText(lang, "Email manzilingiz")}</label><div className="cp-inset flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 focus-within:border-[var(--accent)]"><Mail size={17} className="shrink-0 text-[var(--muted)]" /><input id="help-email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "help-email-error" : undefined} placeholder={customerText(lang, "Email manzilingiz *")} className="cp-input w-full min-w-0 bg-transparent text-[14px] outline-none" /></div>{errors.email && <p id="help-email-error" className="mt-1 text-[13px] text-red-500">{customerText(lang, errors.email)}</p>}</div>
              </div>
              <div><label htmlFor="help-subject" className="mb-1 block text-[14px] text-[var(--secondary)]">{customerText(lang, "Mavzu *")}</label><ThemedSelect id="help-subject" value={form.subject} onValueChange={(subject) => updateField("subject", subject)} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "help-subject-error" : undefined} className="cp-input h-10 w-full rounded-md border border-[var(--line)] bg-[var(--input)] px-3 text-[14px] outline-none focus:border-[var(--accent)]"><option value="">{customerText(lang, "Mavzuni tanlang")}</option><option value="travel">{customerText(lang, "Sayohat haqida")}</option><option value="booking">{customerText(lang, "Bron va to‘lov haqida")}</option><option value="documents">{customerText(lang, "Viza va hujjatlar haqida")}</option><option value="other">{customerText(lang, "Boshqa savol")}</option></ThemedSelect>{errors.subject && <p id="help-subject-error" className="mt-1 text-[13px] text-red-500">{customerText(lang, errors.subject)}</p>}</div>
              <div><label htmlFor="help-message" className="mb-1 block text-[14px] text-[var(--secondary)]">{customerText(lang, "Xabaringiz *")}</label><textarea id="help-message" value={form.message} onChange={(event) => updateField("message", event.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? "help-message-error" : undefined} placeholder={customerText(lang, "Savolingizni bu yerda yozing...")} className="cp-input h-[67px] w-full resize-none rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]" />{errors.message && <p id="help-message-error" className="mt-1 text-[13px] text-red-500">{customerText(lang, errors.message)}</p>}</div>
              <button type="submit" disabled={sending} className="cp-action gold-button flex h-[45px] items-center justify-center gap-3 rounded-lg text-[15px] font-semibold text-black"><Send size={17} />  {customerText(lang, "Xabar yuborish")} <ArrowRight size={16} /></button>
              {notice && <p role="status" className="text-[14px] leading-4 text-[var(--accent)]">{customerText(lang, notice)}</p>}
              <p className="text-[13px] leading-4 text-[var(--muted)]">{customerText(lang, "Yuborish hozircha mavjud emas; kiritilgan ma’lumotlar saqlanmaydi.")}</p>
            </form>
          </section>
        </aside>
      </div>
      {chatOpen && <SupportChatModal setOpen={setChatOpen} returnFocusRef={chatButtonRef} />}
    </main>
  );
}
