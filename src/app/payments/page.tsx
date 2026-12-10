import type { Metadata } from "next";
import CustomerShell from "@/features/layout/CustomerShell";
import PaymentsPageContent from "@/features/payments/PaymentsPageContent";

export const metadata: Metadata = {
  title: "To‘lovlar tarixi | Luxury Trip",
  description: "Luxury Trip hisobidagi to‘lovlar tarixi va operatsiyalar holati.",
  openGraph: {
    title: "To‘lovlar tarixi | Luxury Trip",
    description: "Sayohat to‘lovlari tarixi va operatsiyalar tafsilotlari.",
    url: "/payments",
  },
};

export default function PaymentsPage() {
  return <CustomerShell section="payments"><PaymentsPageContent /></CustomerShell>;
}
