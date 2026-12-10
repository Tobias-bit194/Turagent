import type { Tour } from "@/types/tour";
import { homeImages, homeTourImages } from "@/data/home-images";

export function tourImage(tour?: Pick<Tour, "slug" | "image" | "preferCatalogImage"> | null) {
  return tour ? (tour.preferCatalogImage ? tour.image : homeTourImages[tour.slug]?.src || tour.image) : homeImages.hero;
}
