import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** L'hora del servidor. Pública: els reproductors no inicien sessió. */
export async function GET() {
  return NextResponse.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
