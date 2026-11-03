import type { Metadata } from "next";

import RegisterPageContent from "@/features/auth/RegisterPageContent";

export const metadata: Metadata = {
  title: "Ro‘yxatdan o‘tish",
  description:
    "Luxury Travel ro‘yxatdan o‘tish sahifasi. Hozircha faqat demo rejimida ishlaydi va haqiqiy hisob yaratmaydi.",
  openGraph: {
    title: "Ro‘yxatdan o‘tish | Luxury Travel",
    description: "Luxury Travel ro‘yxatdan o‘tish sahifasining demo ko‘rinishi.",
    url: "/register",
  },
};

export default function RegisterPage() {
  return <RegisterPageContent />;
}
