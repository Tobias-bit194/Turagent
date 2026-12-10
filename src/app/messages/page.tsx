import type { Metadata } from "next";
import CustomerShell from "@/features/layout/CustomerShell";
import MessagesPageContent from "@/features/messages/MessagesPageContent";

export const metadata: Metadata = {
  title: "Xabarlar | Luxury Trip",
  description: "Luxury Trip xabarlari, sayohat eslatmalari va takliflarini ko‘ring.",
  openGraph: {
    title: "Xabarlar | Luxury Trip",
    description: "Sayohat eslatmalari va takliflari uchun xabarlar sahifasi.",
    url: "/messages",
  },
};

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ message?: string | string[]; filter?: string | string[] }> }) {
  const { message, filter } = await searchParams;
  const unread = filter === "unread";
  return <CustomerShell section="messages"><MessagesPageContent key={JSON.stringify([unread, message])} unread={unread} messageId={typeof message === "string" ? message : null} /></CustomerShell>;
}
