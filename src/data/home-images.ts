// Home-only presentation assets. Shared tour records and other pages stay unchanged.
export const homeImages = {
  hero: "/images/home/hero.webp",
  flight: "/images/home/flight.webp",
  maldives: "/images/home/maldives.webp",
  santorini: "/images/home/santorini.webp",
};

export const homeTourImages: Record<string, { src: string; position: string }> = {
  "dubai-detail-page": { src: "/images/home/dubai.webp", position: "50% 45%" },
  "istanbul-detail-page": { src: "/images/home/istanbul.webp", position: "50% 45%" },
  "bali-detail-page": { src: "/images/home/bali.webp", position: "50% 48%" },
  "santorini-detail-page": { src: homeImages.santorini, position: "50% 48%" },
  "tayland-detail-page": { src: "/images/home/bangkok.webp", position: "50% 78%" },
  "maldives-detail-page": { src: homeImages.maldives, position: "50% 46%" },
  "paris-detail-page": { src: "/images/home/paris.webp", position: "50% 48%" },
  "tokyo-detail-page": { src: "/images/home/tokyo.webp", position: "50% 50%" },
};
