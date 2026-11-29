import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUsuari } from "@/lib/admin";

export async function POST(req: NextRequest) {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;
  const { title, body, status, screenIds, department, generatedHtml } = await req.json();
  try {
    const content = await prisma.content.create({
      data: {
        title,
        body,
        status,
        department,
        generatedHtml,
        authorId: usuari.id,
        screens: {
          create: ((screenIds || []) as string[]).map((screenId) => ({ screenId })),
        },
      },
    });
    return NextResponse.json(content);
  } catch (error: any) {
    console.error("ERROR CREATING CONTENT:", {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
      stack: error?.stack,
    });
    return NextResponse.json({ error: "Error creando contenido" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;
  try {
    const contents = await prisma.content.findMany({
      include: { author: { select: { id: true, name: true } }, screens: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(contents);
  } catch (error) {
    console.error("ERROR CONTENTS:", error);
    return NextResponse.json({ error: "Error obtenint els continguts" }, { status: 500 });
  }
}
