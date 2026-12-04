import { getFlights } from "@/services/api/flights";

export async function GET() {
  try { return Response.json(await getFlights()); }
  catch (error) {
    console.error("Flights GET failed:", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "FLIGHTS_UNAVAILABLE" }, { status: 503 });
  }
}
