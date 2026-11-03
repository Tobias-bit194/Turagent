import type { Metadata } from "next";

import { getTour } from "@/data/tours";
import BookingPageContent from "@/features/booking/BookingPageContent";
import Header from "@/features/header/Header";

export const metadata: Metadata = {
  title: "Bron qilish | Luxury Travel",
  description: "Luxury Travel sayohati uchun demo bron qilish jarayoni. Haqiqiy bron yoki to‘lov yaratilmaydi.",
  openGraph: {
    title: "Bron qilish | Luxury Travel",
    description: "Tanlangan sayohat ma’lumotlarini ko‘rib chiqish uchun demo bron qilish sahifasi.",
    url: "/booking",
  },
};

type Props = {
  searchParams: Promise<{ tour?: string | string[] }>;
};

export default async function BookingPage({ searchParams }: Props) {
  const { tour: slug } = await searchParams;
  const tour = typeof slug === "string" ? getTour(slug) : undefined;

  return (
    <>
      <Header />
      <BookingPageContent tour={tour} />
    </>
  );
}
