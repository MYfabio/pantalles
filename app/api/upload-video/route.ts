import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { VIDEO_MAX_BYTES, VIDEO_TYPES } from "@/lib/media-limits";
import { requireUsuari } from "@/lib/admin";

export const dynamic = "force-dynamic";

/** Primers bytes: el `file.type` el decideix qui puja i no és de fiar. */
function esVideo(b: Buffer, type: string): boolean {
  if (type === "video/mp4") return b.length >= 12 && b.subarray(4, 8).toString("ascii") === "ftyp";
  return b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3;
}

/**
 * Desa el vídeo d'un bloc i en retorna l'adreça.
 *
 * Va a la mateixa taula que les imatges (mime, bytes, mida): és el mateix
 * problema, un fitxer que no canvia mai i que les pantalles demanen amb una
 * adreça pública. La durada la comprova l'editor abans de pujar-lo, perquè
 * llegir-la aquí voldria dir descodificar el vídeo al servidor; el que sí que
 * es comprova és el tipus i la mida, que són els que protegeixen la base de
 * dades.
 */
export async function POST(req: NextRequest) {
  const usuari = await requireUsuari();
  if (usuari instanceof NextResponse) return usuari;

  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Falta el fitxer" }, { status: 400 });
    }
    if (!VIDEO_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "El vídeo ha de ser MP4 o WebM" }, { status: 400 });
    }
    if (file.size > VIDEO_MAX_BYTES) {
      return NextResponse.json(
        { error: `El vídeo és massa gran (màxim ${Math.round(VIDEO_MAX_BYTES / 1024 / 1024)} MB)` },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!esVideo(bytes, file.type)) {
      return NextResponse.json({ error: "El fitxer no és un vídeo MP4 o WebM" }, { status: 400 });
    }
    const media = await prisma.storedImage.create({
      data: { mime: file.type, bytes, size: bytes.length },
      select: { id: true },
    });

    return NextResponse.json({ url: `/api/media/${media.id}` });
  } catch (error: any) {
    console.error("ERROR UPLOADING VIDEO:", { message: error?.message });
    return NextResponse.json({ error: "Error pujant el vídeo" }, { status: 500 });
  }
}
