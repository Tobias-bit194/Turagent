"use client";

import { customerText } from "@/i18n/customer";

import { tourImage } from "@/features/layout/travelPresentation";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Bell, CalendarDays, Check, CheckCheck, Gift, Mail,
  Megaphone, Search, Settings, Tag, Trash2, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMessages } from "@/context/MessagesContext";
import { demoMessages } from "@/data/messages";
import { useTours } from "@/context/CatalogContext";
import type { MessageCategory, TravelMessage } from "@/types/message";
import { useLang } from "@/context/LanguageContext";
import { localizeMessage } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Filter = "all" | "unread" | MessageCategory;

const categories: { value: Filter; label: string; icon: LucideIcon }[] = [
  { value: "all", label: "Barchasi", icon: Mail },
  { value: "unread", label: "O‘qilmagan", icon: Bell },
  { value: "booking", label: "Bronlar", icon: CalendarDays },
  { value: "offer", label: "Maxsus takliflar", icon: Tag },
  { value: "news", label: "Yangiliklar", icon: Megaphone },
  { value: "notice", label: "Bildirishnomalar", icon: Settings },
];
const categoryLabels: Record<MessageCategory, string> = {
  booking: "Bron", offer: "Taklif", news: "Yangilik", notice: "Bildirishnoma",
};
const categoryIcons: Record<MessageCategory, LucideIcon> = {
  booking: CalendarDays, offer: Gift, news: Megaphone, notice: Bell,
};
const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

function formatDate(value: string, lang: "uz" | "ru" | "en") {
  const date = new Date(value);
  return `${date.getDate()} ${lang === "uz" ? months[date.getMonth()] : date.toLocaleString(lang === "ru" ? "ru-RU" : "en-GB", { month: "long" })} ${date.getFullYear()} · ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export default function MessagesPageContent({ messageId }: { messageId: string | null }) {
  const { getTour } = useTours();
  const { messages: remaining, unreadCount, ready, isUnread, markRead, markAllRead, deleteMessage } = useMessages();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(demoMessages[0]?.id ?? null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const lang = useLang();
  const localized = remaining.map((message) => localizeMessage(message, lang));

  useEffect(() => {
    if (!messageId || !ready) return;
    const timer = window.setTimeout(() => {
      const message = remaining.find((item) => item.id === messageId);
      if (!message) return;
      setFilter("all");
      setQuery("");
      setSelectedId(message.id);
      markRead(message.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [messageId, remaining, ready, markRead]);

  const normalizedQuery = query.trim().toLocaleLowerCase("uz");
  const visible = localized.filter((message) =>
    (filter === "all" || (filter === "unread" ? isUnread(message) : message.category === filter)) &&
    (!normalizedQuery || `${message.title} ${message.preview} ${message.body}`.toLocaleLowerCase().includes(normalizedQuery)),
  );
  const selected = localized.find((message) => message.id === selectedId) ?? null;

  function chooseMessage(message: TravelMessage) {
    setSelectedId(message.id);
    if (isUnread(message)) markRead(message.id);
    if (window.matchMedia("(max-width: 900px)").matches) {
      window.requestAnimationFrame(() => {
        detailsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
        detailsRef.current?.focus({ preventScroll: true });
      });
    }
  }

  function confirmDelete() {
    if (!deleteId) return;
    deleteMessage(deleteId);
    if (selectedId === deleteId) setSelectedId(null);
    setDeleteId(null);
  }

  function resetView() {
    setFilter("all");
    setQuery("");
    setSelectedId(null);
  }

  return (
    <main className="cp-main pb-12">
      <section className="cp-hero relative h-[190px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${"/images/home/hero.webp"}')` }} />
        <div className="messages-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto w-[calc(100%-100px)] pt-6">
          <p className="text-[14px] font-semibold tracking-[4px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[66px] leading-none text-[#1F7071]">{txt(lang, "Xabarlar", "Сообщения", "Messages")}</h1>
          <p className="mt-2 max-w-[420px] text-[22px] leading-snug text-[#FFFFFF]">{txt(lang, "Muhim yangiliklar, xabarnomalar va maxsus takliflar siz uchun", "Важные новости, уведомления и специальные предложения", "Important news, notices, and special offers for you")}</p>
        </div>
      </section>

      <div className="cp-wrap mx-auto grid w-[calc(100%-100px)] grid-cols-[278px_minmax(0,1fr)_480px] cp-messages-layout items-start gap-6 pt-[18px]">
        <aside aria-label={customerText(lang, "Xabar toifalari")} className="cp-panel min-h-[634px] rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-2">
          {categories.map(({ value, icon: Icon }) => {
            const count = value === "all" ? remaining.length : value === "unread" ? unreadCount : remaining.filter((message) => message.category === value).length;
            return <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); setSelectedId(null); }} className={`cp-action ${`flex h-[65px] w-full items-center gap-5 rounded-lg px-5 text-left text-[16px] transition-colors ${filter === value ? "bg-[var(--selected)] font-semibold text-[var(--accent)]" : "hover:bg-[var(--hover)]"}`}`}>
              <Icon size={23} className={filter === value ? "text-[var(--accent)]" : "text-[var(--secondary)]"} />
              <span className="flex-1 whitespace-nowrap">{txt(lang,
                value === "all" ? "Barchasi" : value === "unread" ? "O‘qilmagan" : value === "booking" ? "Bronlar" : value === "offer" ? "Maxsus takliflar" : value === "news" ? "Yangiliklar" : "Bildirishnomalar",
                value === "all" ? "Все" : value === "unread" ? "Непрочитанные" : value === "booking" ? "Брони" : value === "offer" ? "Предложения" : value === "news" ? "Новости" : "Уведомления",
                value === "all" ? "All" : value === "unread" ? "Unread" : value === "booking" ? "Bookings" : value === "offer" ? "Offers" : value === "news" ? "News" : "Notices",
              )}</span>
              <span className={`flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-[15px] font-semibold ${filter === value || value === "unread" ? "bg-[#1F7071] text-[#FFFFFF]" : "bg-[var(--surface-highlight)] text-[var(--secondary)]"}`}>{count}</span>
            </button>;
          })}
          <p className="mx-4 mt-7 border-t border-[var(--line-soft)] pt-4 text-[13px] leading-relaxed text-[var(--muted)]">{txt(lang, "Ko‘rgazmali xabarlar · faqat shu brauzerda saqlanadi", "Показательные сообщения · хранятся только в этом браузере", "Sample messages · stored only in this browser")}</p>
        </aside>

        <section aria-label={customerText(lang, "Xabarlar ro‘yxati")} className="min-w-0">
          <div className="flex h-[46px] gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-[var(--muted)]">
              <Search size={20} />
              <input aria-label={customerText(lang, "Xabarlarni qidirish")} value={query} onChange={(event) => { setQuery(event.target.value); setSelectedId(null); }} placeholder={customerText(lang, "Xabarlarni qidirish...")} className="cp-input min-w-0 flex-1 bg-transparent text-[16px] text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]" />
            </label>
            <button type="button" onClick={markAllRead} disabled={unreadCount === 0} className="cp-action flex shrink-0 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-[15px] font-medium hover:border-[var(--accent)] disabled:opacity-50">
              <CheckCheck size={19} className="text-[var(--accent)]" />  {customerText(lang, "Barchasini o‘qilgan qilish")}
            </button>
          </div>
          <div className="mt-3 space-y-1.5">
            {visible.map((message) => {
              const tour = message.tourSlug ? getTour(message.tourSlug) : null;
              const Icon = categoryIcons[message.category];
              const unread = isUnread(message);
              return <article data-unread={unread} data-selected={selectedId === message.id} key={message.id} className={`cp-message ${`flex min-h-[91px] items-center gap-4 rounded-lg border p-2.5 transition-colors ${selectedId === message.id ? "border-[var(--accent)] bg-[var(--surface-highlight)]" : unread ? "border-[var(--line)] bg-[var(--surface-detail)]" : "border-[var(--line-soft)] bg-[var(--surface)] hover:border-[var(--line-gold)]"}`}`}>
                <button type="button" onClick={() => chooseMessage(message)} aria-label={txt(lang, `${message.title} xabarini ochish`, `Открыть сообщение: ${message.title}`, `Open message: ${message.title}`)} className="cp-action flex min-w-0 flex-1 items-center gap-4 text-left">
                  <span className="flex h-[72px] w-[116px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-[var(--surface-highlight)] text-[var(--accent)]" style={tour ? { backgroundImage: `url('${tourImage(tour)}')`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{!tour && <Icon size={35} />}</span>
                  <span className="min-w-0 flex-1"><span className={`block truncate text-[17px] ${unread ? "font-bold" : "font-semibold"}`}>{message.title}</span><span className="mt-1 line-clamp-2 text-[15px] leading-[19px] text-[var(--muted)]">{message.preview}</span></span>
                </button>
                <div className="flex w-[172px] shrink-0 flex-col items-start gap-1.5">
                  <span className={`rounded-md px-2 py-1 text-[13px] font-semibold messages-badge-${message.category}`}>{customerText(lang, categoryLabels[message.category])}</span>
                  <time dateTime={message.date} className="whitespace-nowrap text-[13px] text-[var(--muted)]">{formatDate(message.date, lang)}</time>
                </div>
                <div className="flex w-6 shrink-0 flex-col items-center gap-1">
                  {unread && <span aria-label={customerText(lang, "O‘qilmagan")} className="h-2.5 w-2.5 rounded-full bg-[#f02c38]" />}
                  {unread && <button type="button" onClick={() => markRead(message.id)} aria-label={txt(lang, `${message.title} — o‘qilgan deb belgilash`, `${message.title} — отметить прочитанным`, `${message.title} — mark as read`)} title={customerText(lang, "O‘qilgan deb belgilash")} className="cp-action rounded p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"><Check size={15} /></button>}
                </div>
              </article>;
            })}
            {visible.length === 0 && <div className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] px-8 py-16 text-center"><Mail size={36} className="mx-auto text-[var(--accent)]" /><h2 className="mt-4 text-[21px] font-semibold">{txt(lang, "Xabarlar topilmadi", "Сообщения не найдены", "No messages found")}</h2><p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Bu toifada yoki qidiruv bo‘yicha xabar yo‘q.", "В этой категории или по поиску сообщений нет.", "There are no messages in this category or search.")}</p><button type="button" onClick={resetView} className="cp-action gold-button mt-5 rounded-lg px-5 py-2.5 text-[15px] font-semibold text-black">{txt(lang, "Barcha xabarlarga qaytish", "Ко всем сообщениям", "Back to all messages")}</button></div>}
          </div>
        </section>

        <aside ref={detailsRef} tabIndex={-1} aria-label={customerText(lang, "Xabar tafsilotlari")} className="cp-panel min-h-[634px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          {selected ? <MessageDetails message={selected} onDelete={() => setDeleteId(selected.id)} /> : <div className="flex min-h-[634px] flex-col items-center justify-center px-9 text-center"><Mail size={42} className="text-[var(--accent)]" /><h2 className="mt-4 text-[22px] font-semibold">{txt(lang, "Xabarni tanlang", "Выберите сообщение", "Select a message")}</h2><p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">{txt(lang, "To‘liq ma’lumotni ko‘rish uchun ro‘yxatdan xabarni oching.", "Откройте сообщение из списка, чтобы увидеть полный текст.", "Open a message from the list to see the full text.")}</p></div>}
        </aside>
      </div>

      {deleteId && <div className="cp-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteId(null); }}><section role="dialog" aria-modal="true" aria-labelledby="delete-message-title" className="cp-dialog w-full max-w-[420px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] p-6 shadow-2xl"><div className="flex items-start justify-between"><h2 id="delete-message-title" className="text-xl font-semibold">{customerText(lang, "Xabarni o‘chirish")}</h2><button type="button" onClick={() => setDeleteId(null)} aria-label={customerText(lang, "Yopish")} className="cp-action rounded p-1 hover:bg-[var(--hover)]"><X size={20} /></button></div><p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">{customerText(lang, "Bu namuna xabar ushbu brauzerdagi ro‘yxatdan olib tashlanadi. Davom etasizmi?")}</p><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setDeleteId(null)} className="cp-action rounded-lg border border-[var(--line)] px-4 py-2 text-[15px]">{customerText(lang, "Bekor qilish")}</button><button type="button" onClick={confirmDelete} className="cp-action cp-danger rounded-lg bg-[#a52a2a] px-4 py-2 text-[15px] font-semibold text-white">{customerText(lang, "O‘chirish")}</button></div></section></div>}
    </main>
  );
}

function MessageDetails({ message, onDelete }: { message: TravelMessage; onDelete: () => void }) {
  const { getTour } = useTours();
  const lang = useLang();
  const tour = message.tourSlug ? getTour(message.tourSlug) : null;
  const Icon = categoryIcons[message.category];
  return <>
    <div className="flex h-[158px] items-center justify-center bg-[var(--surface-highlight)] text-[var(--accent)]" style={tour ? { backgroundImage: `url('${tourImage(tour)}')`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{!tour && <Icon size={60} />}</div>
    <div className="p-4">
      <h2 className="text-[23px] font-semibold leading-tight">{message.title}</h2>
      <div className="mt-3 flex items-center gap-3"><span className={`rounded-md px-3 py-1 text-[13px] font-semibold messages-badge-${message.category}`}>{customerText(lang, categoryLabels[message.category])}</span><time dateTime={message.date} className="text-[14px] text-[var(--muted)]">{formatDate(message.date, lang)}</time></div>
      <p className="mt-5 min-h-[106px] text-[16px] leading-[23px] text-[var(--secondary)]">{message.body}</p>
      {message.bookingId && <div className="cp-panel cp-inset mt-3 rounded-lg border border-[var(--line-soft)] bg-[var(--surface-detail)] px-4 py-3 text-[14px]"><span className="text-[var(--muted)]">{customerText(lang, "Namuna bron raqami")}</span><strong className="ml-3 text-[var(--accent)]">{message.bookingId}</strong></div>}
      <p className="mt-4 text-[13px] text-[var(--muted)]">{customerText(lang, "Ko‘rgazmali xabar · haqiqiy bildirishnoma emas")}</p>
      <div className="mt-5 space-y-2">
        {tour && <Link href={message.bookingId ? "/bookings" : `/${tour.slug}`} className="gold-button flex h-[45px] items-center justify-center gap-3 rounded-lg text-[15px] font-semibold text-black">{customerText(lang, message.bookingId ? "Bron tafsilotlarini ko‘rish" : "Tur haqida batafsil")}<ArrowRight size={17} /></Link>}
        <div className="grid grid-cols-2 gap-2"><button type="button" onClick={onDelete} className="cp-action flex h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--line-gold)] text-[14px] hover:bg-[var(--hover)]"><Trash2 size={16} />  {customerText(lang, "Xabarni o‘chirish")}</button><Link href="/help" className="flex h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--line-gold)] text-[14px] hover:bg-[var(--hover)]"><ArrowRight size={16} />  {customerText(lang, "Yordam")}</Link></div>
      </div>
    </div>
  </>;
}
