import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUsuari } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;

  try {
    const indicators = await prisma.sustainabilityIndicator.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(indicators, {
      headers: { "Cache-Control": "no-store, must-revalidate" },
    });
  } catch (error) {
    console.error("ERROR SUSTAINABILITY INDICATORS:", error);
    return NextResponse.json({ error: "Error obtenint els indicadors" }, { status: 500 });
  }
}
