import type { Metadata } from "next";

import CustomerShell from "@/features/layout/CustomerShell";
import CustomTourPageContent from "@/features/custom-tour/CustomTourPageContent";

export const metadata: Metadata = {
  title: "O‘z turingiz",
  description: "Luxury Trip: yo‘nalish, sana va xizmatlarni o‘zingiz tanlab, so‘rov yuboring. Namoyish shu brauzerda saqlanadi.",
  openGraph: {
    title: "O‘z turingiz | Luxury Trip",
    description: "Yo‘nalish, sana va xizmatlarni o‘zingiz tanlab, so‘rov yuboring.",
    url: "/custom-tour",
    images: [{
      url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200",
      width: 1200,
      height: 630,
      alt: "Sayohat xaritalari",
    }],
  },
};

export default function CustomTourPage() {
  return (
    <CustomerShell section="custom-tour">
      <CustomTourPageContent />
    </CustomerShell>
  );
}
