import { cache } from "react";
import { mockResourceUrl } from "./config";
import { getJson } from "./http";
import { parseFlights } from "./adapters";

export const getFlights = cache(async () => parseFlights(await getJson(mockResourceUrl("flights"))));
