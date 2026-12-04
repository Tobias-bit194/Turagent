"use client";

import { useState } from "react";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { peopleCount, txt } from "@/i18n/text";
import type { TripRequest } from "@/types/trip";
import TripDetails from "@/features/trip-builder/TripDetails";

export default function TripRequestsList({ requests }: { requests: TripRequest[] }) {
  const lang = useLang();
  const [opened, setOpened] = useState<string | null>(null);
  if (!requests.length) return null;
  return <section aria-label={txt(lang, "Konstruktor so‘rovlari", "Заявки конструктора", "Trip builder requests")} className="grid gap-3">
    {requests.map((request) => {
      const source = request.trip?.snapshot?.tour;
      const view = source ? localizeTour(source, lang) : undefined;
      return <article key={request.id} className="cp-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-[22px]">{view ? `${view.name}, ${view.country}` : request.destination}</h2>
          <span className="cp-status">{txt(lang, "Ko‘rib chiqilishi kutilmoqda", "Ожидает рассмотрения", "Awaiting review")}</span>
        </div>
        <p className="mt-2 text-[14px]">{request.departDate} — {request.returnDate} · {peopleCount(lang, request.travelers)} · <strong>${request.total.toLocaleString("en-US")}</strong></p>
        <p className="mt-2 text-[13px] text-[var(--muted)]">{txt(lang, "Demo so‘rov faqat shu brauzerda saqlangan. Adminga yuborilmagan.", "Демозаявка сохранена только в этом браузере. Администратору не отправлена.", "Demo request saved only in this browser. It was not sent to an administrator.")}</p>
        <button type="button" className="cp-action mt-3" aria-expanded={opened === request.id} aria-controls={`request-${request.id}`} onClick={() => setOpened(opened === request.id ? null : request.id)}>{txt(lang, "Batafsil", "Подробнее", "Details")}</button>
        {opened === request.id && <div id={`request-${request.id}`}>
          <p className="mt-3 text-[13px] text-[var(--muted)]">{request.id} · {request.createdAt.slice(0, 10)}</p>
          {request.trip ? <TripDetails trip={request.trip} /> : <dl className="mt-4 grid gap-3 text-[14px]">{[
            [txt(lang, "Parvoz", "Перелёт", "Flight"), request.flight],
            [txt(lang, "Turar joy", "Жильё", "Stay"), request.stay],
            [txt(lang, "Transport", "Транспорт", "Transport"), request.transport],
            [txt(lang, "Joylar", "Места", "Activities"), request.activities],
          ].map(([label, value]) => <div key={label}><dt className="text-[var(--muted)]">{label}</dt><dd>{value || "—"}</dd></div>)}</dl>}
        </div>}
      </article>;
    })}
  </section>;
}
