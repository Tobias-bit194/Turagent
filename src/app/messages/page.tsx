import type { Metadata } from "next";
import Header from "@/features/header/Header";
import MessagesPageContent from "@/features/messages/MessagesPageContent";

export const metadata: Metadata = {
  title: "Xabarlar | Luxury Trip",
  description: "Luxury Trip xabarlar sahifasining namoyish versiyasi: sayohat eslatmalari va takliflar.",
  openGraph: {
    title: "Xabarlar | Luxury Trip",
    description: "Sayohat eslatmalari va takliflar uchun namoyish xabarlar sahifasi.",
    url: "/messages",
  },
};

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ message?: string | string[] }> }) {
  const { message } = await searchParams;
  return <><Header /><MessagesPageContent messageId={typeof message === "string" ? message : null} /></>;
}
