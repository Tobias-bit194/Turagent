"use client";

import { useDemoAuth } from "@/context/DemoAuthContext";
import { useBackendResource } from "@/context/useBackendResource";
import type { Booking } from "@/types/booking";
import type { SavedTrip, TripSnapshot } from "@/types/trip";
import type { Tour } from "@/types/tour";

type Row = { id: string; status: "pending" | "confirmed" | "completed" | "cancelled"; departDate: string; returnDate: string | null;
  travelers: number; createdAt: string; total: number; currency: string; tripId: string | null;
  snapshot: Partial<TripSnapshot> & { tour: Tour } };

export function useAccountBookings(includeTrips = true) {
  const { profile } = useDemoAuth();
  const response = useBackendResource<Row[]>(profile ? "bookings" : null);
  const trips = useBackendResource<SavedTrip[]>(profile && includeTrips ? "trips" : null);
  const data: Booking[] = (response.data ?? []).map((row) => {
    const trip = trips.data?.find((trip) => trip.id === row.tripId);
    const snapshot = row.snapshot.costs && row.snapshot.flight ? row.snapshot as TripSnapshot : undefined;
    return { id: row.id, tourSlug: row.snapshot.tour.slug, bookedAt: row.createdAt.slice(0, 10),
      startDate: row.departDate, endDate: row.returnDate ?? row.departDate, travelers: row.travelers,
      status: row.status === "confirmed" ? "upcoming" : row.status, hotel: row.snapshot.stay?.name ?? "", mealPlan: "",
      total: row.total, tour: row.snapshot.tour, trip: trip && snapshot ? { ...trip, snapshot } : undefined };
  });
  return { ...response, data };
}
