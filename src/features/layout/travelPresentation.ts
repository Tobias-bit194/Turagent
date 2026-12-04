import type { Tour } from "@/types/tour";
import { homeImages, homeTourImages } from "@/data/home-images";

export function tourImage(tour?: Pick<Tour, "slug" | "image"> | null) {
  return tour ? homeTourImages[tour.slug]?.src || tour.image : homeImages.hero;
}
