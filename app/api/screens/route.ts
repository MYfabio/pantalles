import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUsuari } from "@/lib/admin";

export async function GET() {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;

  try {
    const screens = await prisma.screen.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(screens);
  } catch (error) {
    return NextResponse.json({ error: "Error obtenint pantalles" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;

  const { name, slug, location } = await req.json();

  try {
    const screen = await prisma.screen.create({
      data: { name, slug, location, active: true },
    });
    return NextResponse.json(screen);
  } catch (error) {
    return NextResponse.json({ error: "Error creant pantalla" }, { status: 500 });
  }
}