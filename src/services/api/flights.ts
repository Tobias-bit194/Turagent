import { cache } from "react";
import { catalogResourceUrl } from "./config";
import { getJson } from "./http";
import { parseFlights } from "./adapters";

export const getFlights = cache(async () => parseFlights(await getJson(catalogResourceUrl("flights"))));
