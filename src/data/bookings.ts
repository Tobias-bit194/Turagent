import type { Booking } from "@/types/booking";

// These records are examples for the interface; they are not user reservations.
export const demoBookings: Booking[] = [
  {
    id: "LT-DEMO-1042",
    tourSlug: "dubai-detail-page",
    bookedAt: "2026-10-15",
    startDate: "2027-03-15",
    endDate: "2027-03-21",
    travelers: 2,
    status: "upcoming",
    hotel: "Atlantis The Palm",
    mealPlan: "All inclusive",
  },
  {
    id: "LT-DEMO-1031",
    tourSlug: "bali-detail-page",
    bookedAt: "2025-11-12",
    startDate: "2026-01-10",
    endDate: "2026-01-17",
    travelers: 2,
    status: "completed",
    hotel: "The Mulia",
    mealPlan: "Nonushta",
  },
  {
    id: "LT-DEMO-1018",
    tourSlug: "istanbul-detail-page",
    bookedAt: "2025-10-02",
    startDate: "2025-12-05",
    endDate: "2025-12-10",
    travelers: 2,
    status: "completed",
    hotel: "CVK Park Bosphorus",
    mealPlan: "Nonushta",
  },
];
