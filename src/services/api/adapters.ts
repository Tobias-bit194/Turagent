import { imageSource } from "@/features/catalog/image-source";
import type { Tour } from "@/types/tour";
import type { Flight } from "@/types/flight";

export { record, string, number, unique };

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("API_INVALID_RECORD");
  return value as Record<string, unknown>;
}
function string(row: Record<string, unknown>, key: string) {
  const value = row[key];
  if (typeof value !== "string" || !value.trim()) throw new Error(`API_INVALID_${key}`);
  return value;
}
function number(row: Record<string, unknown>, key: string) {
  const value = row[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw new Error(`API_INVALID_${key}`);
  return value;
}
export const imageUrl = imageSource;
function unique<T>(rows: T[], key: (row: T) => string) {
  if (new Set(rows.map(key)).size !== rows.length) throw new Error("API_DUPLICATE_IDENTIFIER");
}
function translations(value: unknown) {
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  return { uz: typeof row.uz === "string" ? row.uz : undefined, ru: typeof row.ru === "string" ? row.ru : undefined, en: typeof row.en === "string" ? row.en : undefined };
}
export function parseTours(value: unknown): Tour[] {
  if (!Array.isArray(value)) throw new Error("API_INVALID_COLLECTION");
  const rows = value.map((item) => {
    const row = record(item);
    const slug = string(row, "slug");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("API_INVALID_SLUG");
    if (row.galleryImages !== undefined && (!Array.isArray(row.galleryImages) || !row.galleryImages.every((url) => typeof url === "string"))) throw new Error("API_INVALID_GALLERY");
    if (row.badge !== undefined && typeof row.badge !== "string") throw new Error("API_INVALID_BADGE");
    return {
      id: string(row, "id"), slug, available: typeof row.available === "boolean" ? row.available : undefined, name: string(row, "name"), country: string(row, "country"),
      flag: typeof row.flag === "string" ? row.flag : "", price: number(row, "price"), image: imageUrl(row.image) || "/images/tour-placeholder.svg",
      galleryImages: (row.galleryImages as string[] | undefined ?? []).map(imageUrl).filter(Boolean),
      description: typeof row.description === "string" ? row.description : "",
      preferCatalogImage: row.preferCatalogImage === true, nameTranslations: translations(row.nameTranslations), descriptionTranslations: translations(row.descriptionTranslations),
      duration: typeof row.duration === "string" ? row.duration : "",
      category: typeof row.category === "string" ? row.category : "",
      badge: typeof row.badge === "string" ? row.badge.trim() || undefined : undefined,
    };
  });
  unique(rows, (row) => String(row.id)); unique(rows, (row) => row.slug);
  return rows;
}
export function parseFlights(value: unknown): Flight[] {
  if (!Array.isArray(value)) throw new Error("API_INVALID_COLLECTION");
  const rows = value.map((item): Flight => {
    const row = record(item);
    if (typeof row.available !== "boolean" || row.currency !== "USD") throw new Error("API_INVALID_FLIGHT");
    const stops = number(row, "stops");
    if (!Number.isInteger(stops)) throw new Error("API_INVALID_STOPS");
    const departureTime = string(row, "departureTime"), arrivalTime = string(row, "arrivalTime");
    if (![departureTime, arrivalTime].every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time))) throw new Error("API_INVALID_TIME");
    return {
      id: string(row, "id"), destinationSlug: string(row, "destinationSlug"), airline: string(row, "airline"),
      airlineLogo: imageUrl(row.airlineLogo), flightNumber: string(row, "flightNumber"),
      departureCity: string(row, "departureCity"), departureAirport: string(row, "departureAirport"),
      arrivalCity: string(row, "arrivalCity"), arrivalAirport: string(row, "arrivalAirport"),
      departureTime, arrivalTime, duration: string(row, "duration"), price: number(row, "price"),
      currency: "USD", flightClass: string(row, "flightClass"), stops,
      baggage: typeof row.baggage === "string" ? row.baggage : "", available: row.available,
    };
  });
  unique(rows, (row) => row.id);
  return rows;
}
