import type { Metadata } from "next";

import Header from "@/features/header/Header";
import HelpPageContent from "@/features/help/HelpPageContent";

export const metadata: Metadata = {
  title: "Yordam markazi",
  description: "Luxury Travel yordam markazi: sayohatlarni qidirish, bron, to‘lov va hujjatlar haqidagi ko‘p so‘raladigan savollar.",
  openGraph: {
    title: "Yordam markazi | Luxury Travel",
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

export default function HelpPage() {
  return (
    <>
      <Header />
      <HelpPageContent />
    </>
  );
}
