import type { Metadata } from "next";
import Header from "@/features/header/Header";
import PaymentsPageContent from "@/features/payments/PaymentsPageContent";

export const metadata: Metadata = {
  title: "To‘lovlar tarixi | Luxury Travel",
  description: "Luxury Travel sayohat to‘lovlari tarixi sahifasining namoyish versiyasi.",
  openGraph: {
    title: "To‘lovlar tarixi | Luxury Travel",
    description: "Sayohat to‘lovlari tarixi sahifasining namoyish versiyasi.",
    url: "/payments",
  },
};

export default function PaymentsPage() {
  return <><Header /><PaymentsPageContent /></>;
}
