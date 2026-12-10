import type { Metadata } from "next";

import CustomerShell from "@/features/layout/CustomerShell";
import HelpPageContent from "@/features/help/HelpPageContent";
import { getPageCopy, pageMetadata } from "@/services/api/pageCopy";

const metadata: Metadata = {
  title: "Yordam markazi",
  description: "Luxury Trip yordam markazi: sayohatlarni qidirish, bron, to‘lov va hujjatlar haqidagi ko‘p so‘raladigan savollar.",
  openGraph: {
    title: "Yordam markazi | Luxury Trip",
    description: "Sayohat, bron va hujjatlar bo‘yicha savol va javoblar.",
    url: "/help",
    images: [{
      url: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200",
      width: 1200,
      height: 630,
      alt: "Samolyot manzarasi",
    }],
  },
};
export function generateMetadata() { return pageMetadata("/help", metadata); }

export default async function HelpPage() {
  const copy = await getPageCopy("/help");
  return (
    <CustomerShell section="help">
      <HelpPageContent copy={copy} />
    </CustomerShell>
  );
}
