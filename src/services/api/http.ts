import "server-only";

export async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`API_HTTP_${response.status}`);
  return response.json();
}
