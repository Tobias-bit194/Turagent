import type { SavedTrip, TripSnapshot } from "@/types/trip";
import { createTripStore } from "./localTripStore";
import { parseTours, parseFlights } from "@/services/api/adapters";

export function isTripSnapshot(value: unknown): value is TripSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as TripSnapshot;
  try { parseTours([snapshot.tour]); parseFlights([snapshot.flight]); } catch { return false; }
  const copy = (value: unknown) => Array.isArray(value) && value.length === 3 && value.every((item) => typeof item === "string");
  const finite = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0;
  const strings = (value: unknown) => Array.isArray(value) && value.every((item) => typeof item === "string");
  return !!snapshot.costs && [snapshot.costs.flight, snapshot.costs.stay, snapshot.costs.transport, snapshot.costs.activities, snapshot.costs.total].every(finite)
    && (snapshot.stay === null || !!snapshot.stay && typeof snapshot.stay.name === "string" && finite(snapshot.stay.pricePerNight) && copy(snapshot.stay.area) && strings(snapshot.stay.amenities)
      && (!snapshot.stay.localSupplement || copy(snapshot.stay.localSupplement.area) && copy(snapshot.stay.localSupplement.description) && strings(snapshot.stay.localSupplement.amenities)))
    && (snapshot.transport === null || !!snapshot.transport && copy(snapshot.transport.name) && copy(snapshot.transport.description) && finite(snapshot.transport.price)
      && (!snapshot.transport.vehicle || copy(snapshot.transport.vehicle)) && (!snapshot.transport.features || strings(snapshot.transport.features))
      && (!snapshot.transport.localSupplement || copy(snapshot.transport.localSupplement.name) && copy(snapshot.transport.localSupplement.description)))
    && Array.isArray(snapshot.activities) && snapshot.activities.every((item) => !!item && copy(item.name) && finite(item.pricePerPerson));
}

export function parseSavedTrip(value: unknown): SavedTrip | null {
  if (!value || typeof value !== "object") return null;
  const trip = value as SavedTrip;
  if (typeof trip.id !== "string" || typeof trip.createdAt !== "string" || typeof trip.destinationSlug !== "string" || typeof trip.departureId !== "string"
    || typeof trip.departDate !== "string" || typeof trip.returnDate !== "string" || !Number.isInteger(trip.travelers) || trip.travelers < 1 || trip.travelers > 12
    || ![trip.flightId, trip.stayId, trip.transportId].every((id) => id === null || typeof id === "string")
    || !Array.isArray(trip.activityIds) || !trip.activityIds.every((id) => typeof id === "string") || typeof trip.budget !== "string") return null;
  return { ...trip, snapshot: isTripSnapshot(trip.snapshot) ? trip.snapshot : undefined };
}

const store = createTripStore("luxury-travel-saved-trips", parseSavedTrip);
export const getSavedSnapshot = store.getSnapshot;
export const getSavedServerSnapshot = store.getServerSnapshot;
export const subscribeSaved = store.subscribe;
export function saveTripLocally(trip: SavedTrip) {
  return store.update((rows) => [trip, ...rows.filter((row) => !row || typeof row !== "object" || (row as { id?: unknown }).id !== trip.id)]);
}
export function deleteSavedTrip(id: string) {
  return store.update((rows) => rows.filter((row) => !row || typeof row !== "object" || (row as { id?: unknown }).id !== id));
}
