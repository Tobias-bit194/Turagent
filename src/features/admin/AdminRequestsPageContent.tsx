"use client";

import Link from "next/link";
import { useState } from "react";
import { Send } from "lucide-react";

import { useCustomTours } from "@/context/CustomTourContext";
import { useLang } from "@/context/LanguageContext";
import { peopleCount, txt, type Lang } from "@/i18n/text";
import type { BudgetId, CustomTourRequest, ServiceId, StarId, StyleId } from "@/types/customTour";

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

export default function AdminRequestsPageContent() {
  const lang = useLang();
  const { requests, ready, replyToRequest } = useCustomTours();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const selected = requests.find((request) => request.id === pickedId) ?? requests[0] ?? null;
  const pending = requests.filter((request) => request.status === "pending").length;
  const draft = selected ? drafts[selected.id] ?? selected.adminReply : "";

  function sendReply() {
    if (!selected) return;
    const saved = replyToRequest(selected.id, draft);
    if (!saved) {
      setError(txt(lang, "Javob matnini yozing. Saqlanmasa, brauzer xotirasi to‘lgan bo‘lishi mumkin.", "Напишите текст ответа. Если он не сохранился, память браузера может быть заполнена.", "Write a reply. If it does not save, browser storage may be full."));
      setSavedId(null);
      return;
    }
    setError("");
    setSavedId(selected.id);
  }

  return (
    <main className="pb-16">
      <section className="relative h-[190px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1800')" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121716] via-[#121716]/78 to-[#121716]/30" />
        <div className="relative mx-auto flex h-full w-[calc(100%-120px)] flex-col justify-center">
          <p className="text-[12px] font-semibold tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[58px] leading-none"><span className="text-[#1F7071]">{txt(lang, "Admin", "Админ", "Admin")}</span> {txt(lang, "so‘rovlari", "запросы", "requests")}</h1>
          <p className="mt-2 max-w-[760px] text-[20px] text-[#FFFFFF]">{txt(lang, "Mijoz tuzgan turlarni ko‘rib, javob yozing. Bu namoyish: javob shu brauzerdagi mijoz sahifasida chiqadi.", "Просмотрите туры, которые составил клиент, и напишите ответ. Это демонстрация: ответ появится на странице клиента в этом браузере.", "Review the tours a client built and write a reply. This is a demo: the reply appears on the client page in this browser.")}</p>
        </div>
      </section>

      {!ready ? <p className="mx-auto mt-8 w-[calc(100%-120px)] text-[var(--muted)]">{txt(lang, "So‘rovlar yuklanmoqda...", "Запросы загружаются...", "Requests are loading...")}</p> : requests.length === 0 ? (
        <section className="mx-auto mt-8 w-[calc(100%-120px)] rounded-xl border border-[var(--line)] bg-[var(--surface)] px-8 py-14 text-center">
          <h2 className="text-[26px] font-semibold">{txt(lang, "Hali so‘rov yo‘q", "Запросов пока нет", "There are no requests yet")}</h2>
          <p className="mt-2 text-[var(--muted)]">{txt(lang, "Mijoz o‘z turini tuzib yuborgach, u shu yerda chiqadi.", "Когда клиент составит и отправит свой тур, он появится здесь.", "When a client builds and sends a tour, it will appear here.")}</p>
          <Link href="/custom-tour" className="gold-button mt-6 inline-flex rounded-lg px-5 py-3 text-[16px] font-semibold text-black">{txt(lang, "Tur tuzish sahifasi", "Страница создания тура", "Tour builder page")}</Link>
        </section>
      ) : (
        <div className="mx-auto mt-6 grid w-[calc(100%-120px)] grid-cols-[360px_minmax(0,1fr)] items-start gap-5">
          <aside className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
            <p className="px-2 py-2 text-[15px] text-[var(--muted)]">{txt(lang, `${pending} ta javobsiz`, `${pending} без ответа`, `${pending} waiting`)}</p>
            <div className="grid gap-2">{requests.map((request) => <RequestButton key={request.id} request={request} lang={lang} active={selected?.id === request.id} onPick={() => { setPickedId(request.id); setError(""); setSavedId(null); }} />)}</div>
          </aside>
          {selected && (
            <section className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[14px] text-[var(--muted)]">{selected.id}</p>
                  <h2 className="mt-1 text-[28px] font-semibold">{selected.destination}</h2>
                </div>
                <span className={`rounded-md px-3 py-1.5 text-[14px] font-semibold ${selected.status === "answered" ? "bg-[#167846] text-white" : "bg-[#1F7071] text-white"}`}>{selected.status === "answered" ? txt(lang, "Javob berilgan", "Отвечено", "Answered") : txt(lang, "Yangi", "Новый", "New")}</span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-[16px]">
                <Info label={txt(lang, "Sanalar", "Даты", "Dates")} value={`${selected.startDate} – ${selected.endDate}`} />
                <Info label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, selected.travelers)} />
                <Info label={txt(lang, "Uslub", "Стиль", "Style")} value={styleLabel(selected.style, lang)} />
                <Info label={txt(lang, "Mehmonxona", "Отель", "Hotel")} value={starLabel(selected.stars, lang)} />
                <Info label={txt(lang, "Byudjet", "Бюджет", "Budget")} value={budgetLabel(selected.budget, lang)} />
                <Info label={txt(lang, "Mijoz", "Клиент", "Client")} value={`${selected.contactName} · ${selected.contactEmail} · ${selected.contactPhone}`} />
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">{selected.services.map((id) => <span key={id} className="rounded-full border border-[var(--line-gold)] px-3 py-1 text-[14px] text-[var(--accent)]">{serviceLabel(id, lang)}</span>)}</div>
              <p className="mt-4 rounded-lg bg-[var(--surface-detail)] p-4 text-[16px] leading-6">{selected.notes || txt(lang, "Qo‘shimcha istak yozilmagan.", "Дополнительных пожеланий нет.", "No extra wishes were written.")}</p>
              <label htmlFor="admin-reply" className="mt-5 block text-[16px] font-semibold">{txt(lang, "Mijozga javob", "Ответ клиенту", "Reply to the client")}</label>
              <textarea id="admin-reply" value={draft} onChange={(event) => { setDrafts((current) => ({ ...current, [selected.id]: event.target.value })); setSavedId(null); }} className="mt-2 h-[120px] w-full resize-none rounded-lg border border-[var(--line)] bg-[var(--input)] px-4 py-3 text-[16px] outline-none focus:border-[var(--accent)]" />
              {error && <p className="mt-2 text-[14px] text-red-500">{error}</p>}
              {savedId === selected.id && <p className="mt-2 text-[15px] text-[var(--accent)]">{txt(lang, "Javob saqlandi. Mijoz uni o‘z tur sahifasida ko‘radi.", "Ответ сохранён. Клиент увидит его на странице своего тура.", "The reply is saved. The client will see it on the custom tour page.")}</p>}
              <button type="button" onClick={sendReply} className="gold-button mt-4 flex h-[46px] items-center gap-2 rounded-lg px-5 text-[16px] font-semibold text-black"><Send size={16} />{txt(lang, "Javobni saqlash", "Сохранить ответ", "Save the reply")}</button>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

function RequestButton({ request, lang, active, onPick }: { request: CustomTourRequest; lang: Lang; active: boolean; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} className={`rounded-lg border px-3 py-3 text-left ${active ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] hover:border-[var(--accent)]"}`}>
      <span className="block text-[16px] font-semibold">{request.destination}</span>
      <span className="mt-1 block text-[14px] text-[var(--muted)]">{request.contactName} · {request.status === "answered" ? txt(lang, "javob bor", "есть ответ", "replied") : txt(lang, "yangi", "новый", "new")}</span>
    </button>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[14px] text-[var(--muted)]">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>;
}
