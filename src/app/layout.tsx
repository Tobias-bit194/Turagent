import { CatalogProvider } from "@/context/CatalogContext";
import "@/features/catalog/catalog.css";
import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { MessagesProvider } from "@/context/MessagesContext";
import { CustomTourProvider } from "@/context/CustomTourContext";
import { DemoAuthProvider } from "@/context/DemoAuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";
import "@/features/layout/responsive.css";
import "@/features/layout/mobile.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const headingFont = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const bodyFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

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
    <html lang="uz" className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('luxury-travel-theme')==='light'){document.documentElement.dataset.theme='light'}var l=localStorage.getItem('luxury-travel-lang');if(l==='ru'||l==='en'||l==='uz'){document.documentElement.lang=l}}catch{}",
          }}
        />
      </head>
      <body><LanguageProvider><CatalogProvider backendEnabled={Boolean(process.env.BACKEND_API_BASE_URL)}><DemoAuthProvider><FavoritesProvider><MessagesProvider><CustomTourProvider>{children}</CustomTourProvider></MessagesProvider></FavoritesProvider></DemoAuthProvider></CatalogProvider></LanguageProvider></body>
    </html>
  );
}
