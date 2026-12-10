import "server-only";

// Other providers can add their own base URL here without changing UI models.
export function mockResourceUrl(resource: "tours" | "flights") {
  const base = process.env.MOCK_API_BASE_URL?.trim();
  if (!base) throw new Error("API_NOT_CONFIGURED");
  const url = new URL(`${base.replace(/\/+$/, "")}/${resource}`);
  if (url.protocol !== "https:") throw new Error("API_INVALID_URL");
  return url.toString();
}

export function mockServicesResourceUrl(resource: "hotels" | "transport") {
  const base = process.env.MOCK_SERVICES_API_BASE_URL?.trim();
  if (!base) throw new Error("SERVICES_API_NOT_CONFIGURED");
  const url = new URL(`${base.replace(/\/+$/, "")}/${resource}`);
  if (url.protocol !== "https:") throw new Error("API_INVALID_URL");
  return url.toString();
}

export function catalogResourceUrl(resource: "tours" | "flights" | "hotels" | "transport") {
  const backend = process.env.BACKEND_API_BASE_URL?.trim();
  if (backend) return backend.replace(/\/+$/, "") + "/catalog/" + resource;
  return resource === "tours" || resource === "flights" ? mockResourceUrl(resource) : mockServicesResourceUrl(resource);
}
