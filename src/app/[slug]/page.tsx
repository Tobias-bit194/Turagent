import CustomerShell from "@/features/layout/CustomerShell";
import ApiFailure from "@/features/catalog/ApiFailure";
import type { Tour } from "@/types/tour";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getTour } from "@/services/api/tours";
import TourDetail from "@/features/tour-detail/TourDetail";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getTour(slug).catch(() => undefined);

  if (!tour) {
    return {
      title: "Sahifa topilmadi",
    };
  }

  return {
    title: tour.name,
    description: tour.description,

    openGraph: {
      type: "website",
      siteName: "Luxury Trip",
      title: tour.name,
      description: tour.description,
      url: `/${slug}`,
      images: [
        {
          url: tour.image,
          alt: tour.name,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function DetailPage({
  params,
}: Props) {
  const { slug } = await params;
  let tour: Tour | undefined;
  try { tour = await getTour(slug); }
  catch { return <CustomerShell section="tour-detail"><ApiFailure /></CustomerShell>; }

  if (!tour) {
    notFound();
  }

  return <TourDetail tour={tour} />;
}