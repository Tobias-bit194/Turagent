import type { SavedTrip, TripRequest } from "@/types/trip";
import { createTripStore } from "./localTripStore";
import { parseSavedTrip } from "./savedTrips";

function parseRequest(value: unknown): TripRequest | null {
  if (!value || typeof value !== "object") return null;
  const request = value as TripRequest;
  if (![request.id, request.createdAt, request.destination, request.departDate, request.returnDate, request.flight, request.stay, request.transport, request.activities].every((item) => typeof item === "string")
    || !Number.isInteger(request.travelers) || request.travelers < 1 || !Number.isFinite(request.total) || request.total < 0 || request.status !== "pending") return null;
  return { ...request, trip: parseSavedTrip(request.trip) ?? undefined };
}
function signature(trip: SavedTrip) {
  return JSON.stringify([trip.destinationSlug, trip.departureId, trip.departDate, trip.returnDate, trip.travelers, trip.flightId, trip.stayId, trip.transportId, [...trip.activityIds].sort()]);
}
const store = createTripStore("luxury-travel-trip-requests", parseRequest);
export const getRequestsSnapshot = store.getSnapshot;
export const getRequestsServerSnapshot = store.getServerSnapshot;
export const subscribeRequests = store.subscribe;
export function saveTripRequest(request: TripRequest): "saved" | "duplicate" | "error" {
  let duplicate = false;
  const success = store.update((rows) => {
    duplicate = rows.some((row) => {
      const existing = parseRequest(row);
      return existing?.trip && request.trip && signature(existing.trip) === signature(request.trip);
    });
    return duplicate ? rows : [request, ...rows];
  });
  return success ? duplicate ? "duplicate" : "saved" : "error";
}
