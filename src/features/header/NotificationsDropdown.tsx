"use client";

import { imageBackground } from "@/features/catalog/image-source";

import Link from "next/link";
import { Bell, CalendarDays, Megaphone, Tag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMessages } from "@/context/MessagesContext";
import { useTours } from "@/context/CatalogContext";
import type { MessageCategory } from "@/types/message";
import { useLang } from "@/context/LanguageContext";
import { localizeMessage } from "@/i18n/content";
import { txt } from "@/i18n/text";

const categoryIcons: Record<MessageCategory, LucideIcon> = {
  booking: CalendarDays,
  offer: Tag,
  news: Megaphone,
  notice: Bell,
};

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}.${month}.${year}`;
}

export default function NotificationsDropdown({ onClose }: { onClose: () => void }) {
  const { getTour } = useTours();
  const { messages, unreadCount, isUnread } = useMessages();
  const lang = useLang();
  const recent = messages.filter(isUnread).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((message) => localizeMessage(message, lang));

  return (
    <section id="header-notifications" aria-label={txt(lang, "Bildirishnomalar", "Уведомления", "Notifications")} className="absolute right-0 top-12 z-50 w-[380px] rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] p-4 text-[var(--foreground)] shadow-2xl">
      <h2 className="text-[18px] font-semibold text-[var(--accent)]">{txt(lang, "Bildirishnomalar", "Уведомления", "Notifications")}</h2>
      <p className="mt-1 text-[14px] text-[var(--muted)]">{txt(lang, `O‘qilmagan xabarlar: ${unreadCount}`, `Непрочитанные: ${unreadCount}`, `Unread: ${unreadCount}`)}</p>

      {recent.length > 0 ? (
        <ul className="mt-3 divide-y divide-[var(--line-soft)] border-y border-[var(--line-soft)]">
          {recent.map((message) => {
            const tour = message.tourSlug ? getTour(message.tourSlug) : null;
            const Icon = categoryIcons[message.category];
            return <li key={message.id}>
              <Link href={`/messages?message=${encodeURIComponent(message.id)}`} onClick={onClose} className="flex items-start gap-3 rounded-md py-3 hover:bg-[var(--hover)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[var(--surface-highlight)] text-[var(--accent)]" style={tour ? { backgroundImage: imageBackground(tour.image), backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
                  {!tour && <Icon size={20} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{message.title}</span>
                  <span className="mt-0.5 line-clamp-2 text-[13px] leading-4 text-[var(--muted)]">{message.preview}</span>
                  <time dateTime={message.date} className="mt-1 block text-[12px] text-[var(--muted)]">{formatDate(message.date)}</time>
                </span>
                <span aria-label="O‘qilmagan" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
              </Link>
            </li>;
          })}
        </ul>
      ) : <p className="mt-4 rounded-lg border border-[var(--line-soft)] bg-[var(--surface)] px-3 py-5 text-center text-[14px] text-[var(--muted)]">{txt(lang, "Yangi bildirishnomalar yo‘q.", "Новых уведомлений нет.", "No new notifications.")}</p>}

      <Link href="/messages" onClick={onClose} className="gold-button mt-3 flex h-9 items-center justify-center rounded-lg text-[14px] font-semibold text-black">{txt(lang, "Barcha xabarlar", "Все сообщения", "All messages")}</Link>
    </section>
  );
}
