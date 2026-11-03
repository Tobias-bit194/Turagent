export type BookingStatus = "upcoming" | "completed" | "cancelled";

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
};
