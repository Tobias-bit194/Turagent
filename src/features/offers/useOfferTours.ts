"use client";

import { useTours } from "@/context/CatalogContext";
import { useBackendResource } from "@/context/useBackendResource";
import type { Tour } from "@/types/tour";

type Offer = { destinationSlug: string; name: string; image?: string; description?: string; discountPercent?: number | null; badge?: string; source: string };

export function useOfferTours() {
  const { tours, backendEnabled, loading, error } = useTours();
  const offers = useBackendResource<Offer[]>(backendEnabled ? "catalog/offers" : null);
  if (!backendEnabled) return { tours, loading, error, reload: offers.reload };
  const bySlug = new Map<string, Offer>();
  for (const offer of offers.data ?? []) {
    if (!bySlug.has(offer.destinationSlug) || offer.source !== "customer-local") bySlug.set(offer.destinationSlug, offer);
  }
  const listed = tours.flatMap((tour): Tour[] => {
    const offer = bySlug.get(tour.slug);
    if (!offer) return [];
    const discount = offer.discountPercent ?? 0;
    return [{ ...tour, image: offer.image || tour.image, preferCatalogImage: Boolean(offer.image && offer.source !== "customer-local") || tour.preferCatalogImage, badge: offer.badge || tour.badge,
      price: Math.round(tour.price * (100 - discount)) / 100,
      ...(offer.source !== "customer-local" ? { name: offer.name, nameTranslations: undefined, description: offer.description || tour.description } : {}) }];
  });
  return { tours: listed, loading: loading || offers.loading, error: error || offers.error, reload: offers.reload };
}
