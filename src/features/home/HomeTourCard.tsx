"use client";
import type { CSSProperties } from "react";
import type { Tour } from "@/types/tour";
import { homeTourImages } from "@/data/home-images";
import TourCard from "@/features/destinations/TourCard";

export default function HomeTourCard({ tour, showBadge = false }: { tour: Tour; showBadge?: boolean }) {
  const image = homeTourImages[tour.slug];

  return (
    <div
      className="editorial-tour-card"
      style={{ "--home-photo-position": image?.position || "center" } as CSSProperties}
    >
      <TourCard tour={image ? { ...tour, image: image.src } : tour} showBadge={showBadge} imageClassName="editorial-tour-photo" />
    </div>
  );
}
