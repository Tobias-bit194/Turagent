import { getTours } from "@/services/api/tours";

export async function GET() {
  try { return Response.json(await getTours()); }
  catch (error) {
    console.error("Tours GET failed:", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "TOURS_UNAVAILABLE" }, { status: 503 });
  }
}
