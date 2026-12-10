"use client";

import { useDemoAuth } from "@/context/DemoAuthContext";
import { useBackendResource } from "@/context/useBackendResource";
import { api } from "@/services/api/backend";
import { saveServerTrip } from "@/features/trip-builder/serverTrips";
import type { SavedTrip } from "@/types/trip";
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
  const { profile } = useDemoAuth();
  const local = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  const remote = useBackendResource<SavedTrip[]>(profile ? "trips" : null);
  const trips = profile ? remote.data ?? [] : local;
  const [opened, setOpened] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return <section id="my-trips" aria-labelledby="my-trips-title" className="cp-panel scroll-mt-5 p-5">
    <h2 id="my-trips-title">{txt(lang, "Mening sayohatlarim", "Мои путешествия", "My trips")}</h2>
    {profile && local.some((trip) => !trips.some(({ id }) => id === trip.id)) && <button type="button" className="cp-action" onClick={async () => {
      try {
        for (const trip of local.filter((item) => !trips.some(({ id }) => id === item.id))) await saveServerTrip(trip);
      } catch { setError(true); } finally { remote.reload(); }
    }}>{txt(lang, "Mahalliy qoralamalarni import qilish", "Импортировать локальные черновики", "Import local drafts")}</button>}
    {error && <p role="alert">{txt(lang, "O‘chirib bo‘lmadi. Brauzer xotirasini tekshiring.", "Не удалось удалить. Проверьте хранилище браузера.", "Could not delete. Check browser storage.")}</p>}
    {deleted && <p role="status">{txt(lang, "Sayohat o‘chirildi.", "Путешествие удалено.", "Trip deleted.")}</p>}
    {(profile ? remote.loading : trips === getSavedServerSnapshot()) ? <p>{txt(lang, "Yuklanmoqda…", "Загрузка…", "Loading…")}</p> : !trips.length ? <p className="mt-4">{txt(lang, "Hali saqlangan sayohat yo‘q.", "Сохранённых путешествий пока нет.", "No saved trips yet.")}</p> : <ul className="mt-4 grid gap-4">{trips.map((trip) => {
      const source = trip.snapshot?.tour ?? getTour(trip.destinationSlug);
      const view = source ? localizeTour(source, lang) : undefined;
      return <li key={trip.id} className="cp-inset rounded-xl p-4">
        <h3>{view?.name ?? trip.destinationSlug}</h3><p className="text-[14px] text-[var(--muted)]">{trip.departDate} — {trip.returnDate}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-expanded={opened === trip.id} aria-controls={`saved-${trip.id}`} onClick={() => setOpened(opened === trip.id ? null : trip.id)} className="cp-action inline-flex items-center gap-2"><Eye size={16} />{txt(lang, "Ko‘rish", "Просмотр", "View")}</button>
          <Link href={`/trip-builder?trip=${encodeURIComponent(trip.id)}`} className="cp-action inline-flex items-center gap-2"><Pencil size={16} />{txt(lang, "Tahrirlash", "Редактировать", "Edit")}</Link>
          <button type="button" className="cp-action inline-flex items-center gap-2" onClick={async () => {
            try {
              if (profile) { await api("trips/" + trip.id, "DELETE"); remote.reload(); }
              else if (!deleteSavedTrip(trip.id)) throw new Error("Delete failed");
              setError(false); setDeleted(true); if (opened === trip.id) setOpened(null);
            } catch { setError(true); setDeleted(false); }
          }}><Trash2 size={16} />{txt(lang, "O‘chirish", "Удалить", "Delete")}</button>
        </div>
        {opened === trip.id && <div id={`saved-${trip.id}`}><TripDetails trip={trip} /></div>}
      </li>;
    })}</ul>}
  </section>;
}
