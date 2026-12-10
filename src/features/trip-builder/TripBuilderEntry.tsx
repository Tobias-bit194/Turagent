"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useBackendResource } from "@/context/useBackendResource";
import type { SavedTrip } from "@/types/trip";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { ResourceStatus } from "@/features/catalog/CatalogStatus";
import { getSavedServerSnapshot, getSavedSnapshot, subscribeSaved } from "./savedTrips";
import TripBuilderPageContent from "./TripBuilderPageContent";

export default function TripBuilderEntry({ tripId, backendEnabled }: { tripId?: string; backendEnabled: boolean }) {
  const lang = useLang();
  const saved = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  const { profile, ready } = useDemoAuth();
  const remote = useBackendResource<SavedTrip>(tripId && profile ? "trips/" + encodeURIComponent(tripId) : null);
  if (!tripId) return <TripBuilderPageContent key="new" backendEnabled={backendEnabled} />;
  if (!ready || remote.loading) return <ResourceStatus loading error={false} layout="rows" count={1} />;
  if (saved === getSavedServerSnapshot()) return <ResourceStatus loading error={false} layout="rows" count={1} />;
  const trip = profile && remote.data ? remote.data : saved.find((trip) => trip.id === tripId);
  if (!trip) return <main className="tb-container api-status">
    <p>{txt(lang, "Saqlangan sayohat topilmadi. Shu brauzerdagi profilingizni tekshiring.", "Сохранённый маршрут не найден. Проверьте профиль в этом браузере.", "Saved trip not found. Check your profile in this browser.")}</p>
    <Link href="/profile#my-trips">{txt(lang, "Mening sayohatlarim", "Мои путешествия", "My trips")}</Link>
  </main>;
  return <TripBuilderPageContent key={trip.id} initialTrip={trip} backendEnabled={backendEnabled} />;
}
