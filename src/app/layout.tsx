import type { Metadata } from "next";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { MessagesProvider } from "@/context/MessagesContext";
import { DemoAuthProvider } from "@/context/DemoAuthContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),

  title: {
    default: "Luxury Travel",
    template: "%s | Luxury Travel",
  },

  description:
    "Luxury Travel — dunyo bo‘ylab eng yaxshi sayohatlar va qulay narxlar.",

  openGraph: {
    type: "website",
    siteName: "Luxury Travel",
    title: "Luxury Travel — Dunyo sizni kutmoqda",
    description:
      "Eng yaxshi yo‘nalishlar va unutilmas sayohatlar.",
    url: "/home",
    images: [
      {
        url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200",
        width: 1200,
        height: 630,
        alt: "Luxury Travel",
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
              "try{if(localStorage.getItem('luxury-travel-theme')==='light'){document.documentElement.dataset.theme='light'}}catch{}",
          }}
        />
      </head>
      <body><FavoritesProvider><MessagesProvider><DemoAuthProvider>{children}</DemoAuthProvider></MessagesProvider></FavoritesProvider></body>
    </html>
  );
}
