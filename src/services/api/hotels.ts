import { cache } from "react";
import { mockServicesResourceUrl } from "./config";
import { getJson } from "./http";
import { parseHotels } from "./serviceAdapters";

export const getHotels = cache(async () => parseHotels(await getJson(mockServicesResourceUrl("hotels"))));
