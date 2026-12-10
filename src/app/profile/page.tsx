import type { Metadata } from "next";
import CustomerShell from "@/features/layout/CustomerShell";
import ProfilePageContent from "@/features/profile/ProfilePageContent";

export const metadata: Metadata = {
  title: { absolute: "Profil va sozlamalar | Luxury Trip" },
  description: "Luxury Trip shaxsiy kabinetingiz, hisob ma’lumotlari va sozlamalari.",
  openGraph: {
    title: "Profil va sozlamalar | Luxury Trip",
    description: "Luxury Trip shaxsiy kabineti va hisob sozlamalari.",
    url: "/profile",
  },
};

export default function ProfilePage() {
  return <CustomerShell section="profile"><ProfilePageContent /></CustomerShell>;
}
