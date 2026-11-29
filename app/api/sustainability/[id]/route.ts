import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUsuari } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;

  const { enabled, icon, unitat, valorInicial, increment, dataInici, frequencia } = await req.json();

  try {
    const indicator = await prisma.sustainabilityIndicator.update({
      where: { id: params.id },
      data: {
        enabled,
        icon,
        unitat,
        valorInicial: valorInicial !== undefined ? Number(valorInicial) : undefined,
        increment: increment !== undefined ? Number(increment) : undefined,
        dataInici,
        frequencia,
      },
    });
    return NextResponse.json(indicator);
  } catch (error: any) {
    console.error("ERROR UPDATING SUSTAINABILITY INDICATOR:", {
      indicatorId: params.id,
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
      stack: error?.stack,
    });
    return NextResponse.json({ error: "Error actualitzant l'indicador" }, { status: 500 });
  }
}
