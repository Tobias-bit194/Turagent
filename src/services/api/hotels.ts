import { cache } from "react";
import { catalogResourceUrl } from "./config";
import { getJson } from "./http";
import { parseHotels } from "./serviceAdapters";

export const getHotels = cache(async () => parseHotels(await getJson(catalogResourceUrl("hotels"))));
