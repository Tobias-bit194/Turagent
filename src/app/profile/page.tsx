import type { Metadata } from "next";
import Header from "@/features/header/Header";
import ProfilePageContent from "@/features/profile/ProfilePageContent";

export const metadata: Metadata = {
  title: { absolute: "Profil va sozlamalar | Luxury Travel" },
  description: "Luxury Travel namoyish profili, shaxsiy ma’lumotlar va mahalliy sozlamalar.",
  openGraph: {
    title: "Profil va sozlamalar | Luxury Travel",
    description: "Shaxsiy kabinet va sozlamalarning namoyish sahifasi.",
    url: "/profile",
  },
};

export default function ProfilePage() {
  return <><Header /><ProfilePageContent /></>;
}
