import type { Metadata } from "next";

import Header from "@/features/header/Header";
import AdminRequestsPageContent from "@/features/admin/AdminRequestsPageContent";

export const metadata: Metadata = {
  title: "Admin so‘rovlari",
  description: "Luxury Trip namoyishi: mijoz tuzgan tur so‘rovlarini ko‘rib, javob yozing. Javob shu brauzerda saqlanadi.",
  openGraph: {
    title: "Admin so‘rovlari | Luxury Trip",
    description: "Mijoz tuzgan tur so‘rovlarini ko‘rib, javob yozing.",
    url: "/admin",
    images: [{
      url: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200",
      width: 1200,
      height: 630,
      alt: "Ish stoli",
    }],
  },
};

export default function AdminPage() {
  return (
    <>
      <Header />
      <AdminRequestsPageContent />
    </>
  );
}
