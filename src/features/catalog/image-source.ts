export const catalogImagePatterns = [
  { protocol: "https", hostname: "images.unsplash.com", port: "", pathname: "/**" },
  { protocol: "https", hostname: "upload.wikimedia.org", port: "", pathname: "/wikipedia/commons/**" },
] as const;

export const catalogPlaceholder = "/images/tour-placeholder.svg";

export function imageSource(value: unknown) {
  if (typeof value !== "string") return "";
  const source = value.trim();
  if (!source || /[\\\s]/.test(source)) return "";
  if (/^\/(?:images\/|api\/backend\/media\/)[a-zA-Z0-9_./-]+$/.test(source)) return source;
  try {
    const url = new URL(source);
    return url.protocol === "https:" && !url.username && !url.password && !url.hash && !url.port ? url.href : "";
  } catch {
    return "";
  }
}

export function imageBackground(value: unknown) {
  const source = imageSource(value);
  return source && source !== catalogPlaceholder
    ? "url(" + JSON.stringify(source) + "), url(" + JSON.stringify(catalogPlaceholder) + ")"
    : "url(" + JSON.stringify(catalogPlaceholder) + ")";
}
