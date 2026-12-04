import { cache } from "react";
import { mockServicesResourceUrl } from "./config";
import { getJson } from "./http";
import { parseTransport } from "./serviceAdapters";

export const getTransport = cache(async () => parseTransport(await getJson(mockServicesResourceUrl("transport"))));
