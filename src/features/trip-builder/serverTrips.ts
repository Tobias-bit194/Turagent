import { api } from "@/services/api/backend";
import type { SavedTrip } from "@/types/trip";

export function saveServerTrip(trip: SavedTrip) {
  const { destinationSlug, departureId, departDate, returnDate, travelers, flightId, stayId, transportId, activityIds, budget } = trip;
  return api<SavedTrip>("trips/" + trip.id, "PUT", {
    destinationSlug, departureId, departDate, returnDate, travelers, flightId, stayId, transportId, activityIds, budget,
  });
}
