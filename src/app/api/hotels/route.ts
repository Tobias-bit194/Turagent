import { getHotels } from "@/services/api/hotels";

export async function GET() {
  try { return Response.json(await getHotels()); }
  catch (error) {
    console.error("Hotels GET failed:", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "HOTELS_UNAVAILABLE" }, { status: 503 });
  }
}
