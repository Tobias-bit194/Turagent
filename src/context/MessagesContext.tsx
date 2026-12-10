"use client";

import { createContext, useContext, useState } from "react";
import type { TravelMessage, MessageCategory } from "@/types/message";
import { useLang } from "./LanguageContext";
import { useDemoAuth } from "./DemoAuthContext";
import { refreshBackendData, useBackendResource } from "./useBackendResource";
import { api } from "@/services/api/backend";
import { txt } from "@/i18n/text";

type Thread = { id: string; subject: string; bookingId: string | null; messages: {
  id: string; fromStaff: boolean; body: string; customerReadAt: string | null; createdAt: string;
}[] };
type Notice = { id: string; type: string; targetId: string; readAt: string | null; createdAt: string; data: Record<string, string> };
type Context = { messages: TravelMessage[]; unreadCount: number; ready: boolean; readIds: string[]; deletedIds: string[];
  isUnread: (m: TravelMessage) => boolean; markRead: (id: string) => void; markAllRead: () => void; deleteMessage: (id: string) => void };
const Context = createContext<Context | null>(null);

export function MessagesProvider({ children }: { children: React.ReactNode }) {
  const { profile, ready } = useDemoAuth();
  const lang = useLang();
  const inbox = useBackendResource<Thread[]>(profile ? "messages" : null);
  const notices = useBackendResource<Notice[]>(profile ? "notifications" : null);
  const [readIds, setRead] = useState<string[]>([]);
  const [deletedIds, setDeleted] = useState<string[]>([]);
  const threadMessages = (inbox.data ?? []).flatMap((thread) => thread.messages.map((item): TravelMessage => ({
    id: "message:" + item.id, threadId: thread.id, category: thread.bookingId ? "booking" : "notice",
    title: thread.subject, preview: item.body.slice(0, 150), body: item.body, date: item.createdAt,
    initialUnread: item.fromStaff && !item.customerReadAt,
  })));
  const noticeMessages = (notices.data ?? []).filter((item) => item.type !== "message.reply")
    .map((item): TravelMessage => {
      const category = item.type.startsWith("announcement.") ? item.type.split(".")[1] as MessageCategory
        : item.type.startsWith("booking.") ? "booking" : "notice";
      const statusLabels: Record<string, [string, string, string]> = {
        pending: ["Kutilmoqda", "На рассмотрении", "Pending"], confirmed: ["Tasdiqlandi", "Подтверждено", "Confirmed"],
        cancelled: ["Bekor qilindi", "Отменено", "Cancelled"], completed: ["Yakunlandi", "Завершено", "Completed"],
        new: ["Yangi", "Новая", "New"], in_progress: ["Ko‘rib chiqilmoqda", "В работе", "In progress"],
        answered: ["Javob berildi", "Получен ответ", "Answered"], closed: ["Yopildi", "Закрыто", "Closed"],
      };
      const body = item.data.body || (item.data.name || "") + " · " + (statusLabels[item.data.status] ? txt(lang, ...statusLabels[item.data.status]) : item.data.status ?? "");
      return {
        id: "notice:" + item.id, category, title: item.data.title || txt(lang, "Holat yangilandi", "Статус обновлён", "Status updated"),
        body, preview: body.slice(0, 150), date: item.createdAt.slice(0, 10), initialUnread: !item.readAt,
      };
    });
  const messages = [...threadMessages, ...noticeMessages].filter((item) => !deletedIds.includes(item.id)).sort((a, b) => b.date.localeCompare(a.date));
  const isUnread = (item: TravelMessage) => item.initialUnread && !readIds.includes(item.id);
  const update = (path: string, method: "PATCH" | "DELETE", done: () => void) => {
    void api(path, method).then(() => { done(); refreshBackendData(); }).catch(() => window.alert("Xabarni yangilab bo‘lmadi."));
  };
  return <Context.Provider value={{
    messages, readIds, deletedIds, ready: ready && !inbox.loading && !notices.loading,
    unreadCount: messages.filter(isUnread).length, isUnread,
    markRead: (id) => {
      if (readIds.includes(id)) return;
      update(id.startsWith("notice:") ? "notifications/" + id.slice(7) : "messages/read/" + id.slice(8), "PATCH",
        () => setRead((current) => [...current, id]));
    },
    markAllRead: () => update("notifications/read", "PATCH", () => setRead(messages.map(({ id }) => id))),
    deleteMessage: (id) => update(id.startsWith("notice:") ? "notifications/" + id.slice(7) : "messages/" + id.slice(8), "DELETE",
      () => setDeleted((current) => [...current, id])),
  }}>{children}</Context.Provider>;
}

export function useMessages() {
  const context = useContext(Context);
  if (!context) throw new Error("MessagesProvider required");
  return context;
}
