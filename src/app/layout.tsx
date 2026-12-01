import type { Metadata } from "next";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { MessagesProvider } from "@/context/MessagesContext";
import { CustomTourProvider } from "@/context/CustomTourContext";
import { DemoAuthProvider } from "@/context/DemoAuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),

  title: {
    default: "Luxury Trip",
    template: "%s | Luxury Trip",
  },

  description:
    "Luxury Trip — dunyo bo‘ylab eng yaxshi sayohatlar va qulay narxlar.",

  openGraph: {
    type: "website",
    siteName: "Luxury Trip",
    title: "Luxury Trip — Dunyo sizni kutmoqda",
    description:
      "Eng yaxshi yo‘nalishlar va unutilmas sayohatlar.",
    url: "/home",
    images: [
      {
        url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200",
        width: 1200,
        height: 630,
        alt: "Luxury Trip",
      },
    ],
    locale: "uz_UZ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('luxury-travel-theme')==='light'){document.documentElement.dataset.theme='light'}var l=localStorage.getItem('luxury-travel-lang');if(l==='ru'||l==='en'||l==='uz'){document.documentElement.lang=l}}catch{}",
          }}
        />
      </head>
      <body><LanguageProvider><FavoritesProvider><MessagesProvider><DemoAuthProvider><CustomTourProvider>{children}</CustomTourProvider></DemoAuthProvider></MessagesProvider></FavoritesProvider></LanguageProvider></body>
    </html>
  );
}
