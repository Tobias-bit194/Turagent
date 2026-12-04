import { getTransport } from "@/services/api/transport";

export async function GET() {
  try { return Response.json(await getTransport()); }
  catch (error) {
    console.error("Transport GET failed:", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "TRANSPORT_UNAVAILABLE" }, { status: 503 });
  }
}
