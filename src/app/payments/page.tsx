import type { Metadata } from "next";
import CustomerShell from "@/features/layout/CustomerShell";
import PaymentsPageContent from "@/features/payments/PaymentsPageContent";

export const metadata: Metadata = {
  title: "To‘lovlar tarixi | Luxury Trip",
  description: "Luxury Trip sayohat to‘lovlari tarixi sahifasining namoyish versiyasi.",
  openGraph: {
    title: "To‘lovlar tarixi | Luxury Trip",
    description: "Sayohat to‘lovlari tarixi sahifasining namoyish versiyasi.",
    url: "/payments",
  },
};

export default function PaymentsPage() {
  return <CustomerShell section="payments"><PaymentsPageContent /></CustomerShell>;
}
