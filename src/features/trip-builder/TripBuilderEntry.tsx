"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { ResourceStatus } from "@/features/catalog/CatalogStatus";
import { getSavedServerSnapshot, getSavedSnapshot, subscribeSaved } from "./savedTrips";
import TripBuilderPageContent from "./TripBuilderPageContent";

export default function TripBuilderEntry({ tripId }: { tripId?: string }) {
  const lang = useLang();
  const saved = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  if (!tripId) return <TripBuilderPageContent key="new" />;
  if (saved === getSavedServerSnapshot()) return <ResourceStatus loading error={false} layout="rows" count={1} />;
  const trip = saved.find((trip) => trip.id === tripId);
  if (!trip) return <main className="tb-container api-status">
    <p>{txt(lang, "Saqlangan sayohat topilmadi. Shu brauzerdagi profilingizni tekshiring.", "Сохранённый маршрут не найден. Проверьте профиль в этом браузере.", "Saved trip not found. Check your profile in this browser.")}</p>
    <Link href="/profile#my-trips">{txt(lang, "Mening sayohatlarim", "Мои путешествия", "My trips")}</Link>
  </main>;
  return <TripBuilderPageContent key={trip.id} initialTrip={trip} />;
}
