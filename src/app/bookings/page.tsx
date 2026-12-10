import type { Metadata } from "next";

import CustomerShell from "@/features/layout/CustomerShell";
import BookingsPageContent from "@/features/bookings/BookingsPageContent";

export const metadata: Metadata = {
  title: "Mening bronlarim | Luxury Trip",
  description: "Luxury Trip bronlaringiz, sayohat tafsilotlari va so‘rovlar holatini ko‘ring.",
  openGraph: {
    title: "Mening bronlarim | Luxury Trip",
    description: "Luxury Trip bronlari va ularning holati.",
    url: "/bookings",
    images: [{
      url: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200",
      width: 1200,
      height: 630,
      alt: "Sayohat manzarasi",
    }],
  },
};

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ booking?: string | string[] }> }) {
  const { booking } = await searchParams;
  const bookingId = typeof booking === "string" ? booking : null;
  return (
    <CustomerShell section="bookings">
      <BookingsPageContent key={bookingId} bookingId={bookingId} />
    </CustomerShell>
  );
}
