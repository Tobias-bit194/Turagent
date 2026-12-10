import "server-only";

export async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
    ...(process.env.BACKEND_API_BASE_URL ? { cache: "no-store" as const } : { next: { revalidate: 300 } }),
  });
  if (!response.ok) throw new Error(`API_HTTP_${response.status}`);
  return response.json();
}
