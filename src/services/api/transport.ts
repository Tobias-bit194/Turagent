import { cache } from "react";
import { catalogResourceUrl } from "./config";
import { getJson } from "./http";
import { parseTransport } from "./serviceAdapters";

export const getTransport = cache(async () => parseTransport(await getJson(catalogResourceUrl("transport"))));
