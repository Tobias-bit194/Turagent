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
export function imageUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return "";
  try { return new URL(value).protocol === "https:" ? value : ""; } catch { return ""; }
}
function unique<T>(rows: T[], key: (row: T) => string) {
  if (new Set(rows.map(key)).size !== rows.length) throw new Error("API_DUPLICATE_IDENTIFIER");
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
      id: string(row, "id"), slug, name: string(row, "name"), country: string(row, "country"),
      flag: string(row, "flag"), price: number(row, "price"), image: imageUrl(row.image) || "/images/tour-placeholder.svg",
      galleryImages: (row.galleryImages as string[] | undefined ?? []).map(imageUrl).filter(Boolean),
      description: typeof row.description === "string" ? row.description : "",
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
