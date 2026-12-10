import type { Hotel, Transport } from "@/types/services";
import { imageUrl, number, record, string, unique } from "./adapters";

function stringArray(row: Record<string, unknown>, key: string): string[] {
  if (row[key] === undefined) return [];
  if (!Array.isArray(row[key]) || !row[key].every((value) => typeof value === "string")) throw new Error(`API_INVALID_${key}`);
  return [...new Set(row[key] as string[])];
}
function optionalText(row: Record<string, unknown>, key: string) {
  if (row[key] === undefined || row[key] === "") return undefined;
  return string(row, key);
}
function optionalNumber(row: Record<string, unknown>, key: string, maximum = Infinity, integer = false) {
  if (row[key] === undefined) return undefined;
  const value = number(row, key);
  if (value > maximum || integer && !Number.isInteger(value) || key === "capacity" && value < 1) throw new Error(`API_INVALID_${key}`);
  return value;
}
function common(row: Record<string, unknown>) {
  if (row.currency !== "USD" || typeof row.available !== "boolean") throw new Error("API_INVALID_SERVICE");
  const slug = string(row, "destinationSlug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("API_INVALID_SLUG");
  return {
    id: string(row, "id"), destinationSlug: slug, name: string(row, "name"),
    city: string(row, "city"), country: string(row, "country"),
    image: imageUrl(row.image) || "/images/tour-placeholder.svg",
    galleryImages: stringArray(row, "galleryImages").map(imageUrl).filter(Boolean),
    description: optionalText(row, "description") ?? "", currency: "USD" as const,
    available: row.available, capacity: optionalNumber(row, "capacity", Infinity, true),
  };
}
export function parseHotels(value: unknown): Hotel[] {
  if (!Array.isArray(value)) throw new Error("API_INVALID_COLLECTION");
  const rows = value.map((value): Hotel => {
    const row = record(value);
    if (row.type !== "hotel" && row.type !== "hostel" && row.type !== "apartment" && row.type !== "villa") throw new Error("API_INVALID_STAY_TYPE");
    return { ...common(row), type: row.type, pricePerNight: number(row, "pricePerNight"),
      amenities: stringArray(row, "amenities"), address: optionalText(row, "address"),
      rating: optionalNumber(row, "rating", 5), stars: optionalNumber(row, "stars", 5, true) };
  });
  unique(rows, (row) => row.id); return rows;
}
export function parseTransport(value: unknown): Transport[] {
  if (!Array.isArray(value)) throw new Error("API_INVALID_COLLECTION");
  const rows = value.map((value): Transport => {
    const row = record(value);
    if ((row.type !== "transfer" && row.type !== "taxi" && row.type !== "car_rental" && row.type !== "other") || (row.priceType !== "per_trip" && row.priceType !== "per_day")) throw new Error("API_INVALID_TRANSPORT_TYPE");
    return { ...common(row), type: row.type as Transport["type"], price: number(row, "price"),
      priceType: row.priceType as Transport["priceType"], vehicle: optionalText(row, "vehicle"),
      luggage: optionalNumber(row, "luggage", Infinity, true), features: stringArray(row, "features") };
  });
  unique(rows, (row) => row.id); return rows;
}
