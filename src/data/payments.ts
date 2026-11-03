import { demoBookings } from "@/data/bookings";
import { getTour } from "@/data/tours";
import type { Payment } from "@/types/payment";

// All transactions below are interface examples. No payment has taken place.
// Linked examples derive their amount and date from the existing demo booking.
const linkedPayments: Payment[] = demoBookings.map((booking, index) => {
  const tour = getTour(booking.tourSlug);
  if (!tour) throw new Error(`Unknown demo tour: ${booking.tourSlug}`);

  return {
    id: `LT-PAY-DEMO-${String(index + 1).padStart(4, "0")}`,
    bookingId: booking.id,
    tourSlug: booking.tourSlug,
    amount: tour.price * booking.travelers,
    currency: "USD",
    date: booking.bookedAt,
    status: "successful",
    method: index === 1 ? "Mastercard (namuna)" : "Visa (namuna)",
  };
});

const standalonePayments: Payment[] = [
  {
    id: "LT-PAY-DEMO-0004",
    tourSlug: "santorini-detail-page",
    amount: 1450,
    currency: "USD",
    date: "2026-09-05",
    status: "cancelled",
    method: "Uzcard (namuna)",
  },
  {
    id: "LT-PAY-DEMO-0005",
    tourSlug: "paris-detail-page",
    amount: 1200,
    currency: "USD",
    date: "2026-10-20",
    status: "pending",
    method: "Visa (namuna)",
  },
];

export const demoPayments: Payment[] = [...linkedPayments, ...standalonePayments]
  .sort((first, second) => second.date.localeCompare(first.date));
