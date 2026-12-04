"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";
import TripDetails from "@/features/trip-builder/TripDetails";
import { deleteSavedTrip, getSavedServerSnapshot, getSavedSnapshot, subscribeSaved } from "@/features/trip-builder/savedTrips";

export default function MyTrips() {
  const lang = useLang();
  const { getTour } = useTours();
  const trips = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  const [opened, setOpened] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return <section id="my-trips" aria-labelledby="my-trips-title" className="cp-panel scroll-mt-5 p-5">
    <h2 id="my-trips-title">{txt(lang, "Mening sayohatlarim", "Мои путешествия", "My trips")}</h2>
    <p className="mt-2 text-[14px] text-[var(--muted)]">{txt(lang, "Marshrutlar faqat shu brauzerda saqlanadi.", "Маршруты сохраняются только в этом браузере.", "Trips are stored only in this browser.")}</p>
    {error && <p role="alert">{txt(lang, "O‘chirib bo‘lmadi. Brauzer xotirasini tekshiring.", "Не удалось удалить. Проверьте хранилище браузера.", "Could not delete. Check browser storage.")}</p>}
    {deleted && <p role="status">{txt(lang, "Sayohat o‘chirildi.", "Путешествие удалено.", "Trip deleted.")}</p>}
    {trips === getSavedServerSnapshot() ? <p>{txt(lang, "Yuklanmoqda…", "Загрузка…", "Loading…")}</p> : !trips.length ? <p className="mt-4">{txt(lang, "Hali saqlangan sayohat yo‘q.", "Сохранённых путешествий пока нет.", "No saved trips yet.")}</p> : <ul className="mt-4 grid gap-4">{trips.map((trip) => {
      const source = trip.snapshot?.tour ?? getTour(trip.destinationSlug);
      const view = source ? localizeTour(source, lang) : undefined;
      return <li key={trip.id} className="cp-inset rounded-xl p-4">
        <h3>{view?.name ?? trip.destinationSlug}</h3><p className="text-[14px] text-[var(--muted)]">{trip.departDate} — {trip.returnDate}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-expanded={opened === trip.id} aria-controls={`saved-${trip.id}`} onClick={() => setOpened(opened === trip.id ? null : trip.id)} className="cp-action inline-flex items-center gap-2"><Eye size={16} />{txt(lang, "Ko‘rish", "Просмотр", "View")}</button>
          <Link href={`/trip-builder?trip=${encodeURIComponent(trip.id)}`} className="cp-action inline-flex items-center gap-2"><Pencil size={16} />{txt(lang, "Tahrirlash", "Редактировать", "Edit")}</Link>
          <button type="button" className="cp-action inline-flex items-center gap-2" onClick={() => { const success = deleteSavedTrip(trip.id); setError(!success); setDeleted(success); if (success && opened === trip.id) setOpened(null); }}><Trash2 size={16} />{txt(lang, "O‘chirish", "Удалить", "Delete")}</button>
        </div>
        {opened === trip.id && <div id={`saved-${trip.id}`}><TripDetails trip={trip} /></div>}
      </li>;
    })}</ul>}
  </section>;
}
