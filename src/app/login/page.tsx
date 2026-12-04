import "@/features/layout/customer.css";
import type { Metadata } from "next";

import LoginPageContent from "@/features/auth/LoginPageContent";

export const metadata: Metadata = {
  title: "Kirish",
  description:
    "Luxury Trip akkauntiga kirish sahifasi. Kirish hozircha demo rejimida, haqiqiy avtorizatsiya mavjud emas.",
  openGraph: {
    title: "Kirish | Luxury Trip",
    description: "Luxury Trip kirish sahifasining demo ko‘rinishi.",
    url: "/login",
  },
};

export default function LoginPage() {
  return <LoginPageContent />;
}
