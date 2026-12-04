import ApiFailure from "@/features/catalog/ApiFailure";
import type { Tour } from "@/types/tour";
import type { Metadata } from "next";

import { getTour } from "@/services/api/tours";
import BookingPageContent from "@/features/booking/BookingPageContent";
import CustomerShell from "@/features/layout/CustomerShell";

export const metadata: Metadata = {
  title: "Bron qilish | Luxury Trip",
  description: "Luxury Trip sayohati uchun demo bron qilish jarayoni. Haqiqiy bron yoki to‘lov yaratilmaydi.",
  openGraph: {
    title: "Bron qilish | Luxury Trip",
    description: "Tanlangan sayohat ma’lumotlarini ko‘rib chiqish uchun demo bron qilish sahifasi.",
    url: "/booking",
  },
};

type Props = {
  searchParams: Promise<{ tour?: string | string[] }>;
};

export default async function BookingPage({ searchParams }: Props) {
  const { tour: slug } = await searchParams;
  let tour: Tour | undefined;
  try { tour = typeof slug === "string" ? await getTour(slug) : undefined; }
  catch { return <CustomerShell section="booking"><ApiFailure /></CustomerShell>; }

  return (
    <CustomerShell section="booking">
      <BookingPageContent tour={tour} />
    </CustomerShell>
  );
}
