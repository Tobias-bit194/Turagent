import { cache } from "react";
import { catalogResourceUrl } from "./config";
import { getJson } from "./http";
import { parseTours } from "./adapters";

export const getTours = cache(async () => parseTours(await getJson(catalogResourceUrl("tours"))));
export async function getTour(slug: string) {
  return (await getTours()).find((tour) => tour.slug === slug);
}
