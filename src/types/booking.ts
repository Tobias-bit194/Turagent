import type { Tour } from "./tour";
import type { SavedTrip } from "./trip";

export type BookingStatus = "pending" | "upcoming" | "completed" | "cancelled";

export type Booking = {
  id: string;
  tourSlug: string;
  bookedAt: string;
  startDate: string;
  endDate: string;
  travelers: number;
  status: BookingStatus;
  hotel: string;
  mealPlan: string;
  total?: number;
  tour?: Tour;
  trip?: SavedTrip;
};
