import { NextResponse } from "next/server";
import { prisma } from "./prisma";

export const AI_INPUT_MAX = 2000;
export const AI_TIMEOUT_MS = 50_000;

const DEFAULT_DAILY = { text: 60, image: 20 } as const;

function dailyLimit(kind: keyof typeof DEFAULT_DAILY) {
  const parsed = Number(process.env[kind === "text" ? "AI_DAILY_LIMIT_TEXT" : "AI_DAILY_LIMIT_IMAGE"]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_DAILY[kind];
}

/**
 * Suma una petició al compte d'avui de la persona (en una sola instrucció, perquè
 * les peticions simultànies no se'l saltin). Retorna la resposta 429 si l'ha passat.
 */
export async function consumirCupoIa(userId: string, kind: keyof typeof DEFAULT_DAILY): Promise<NextResponse | null> {
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "AiUsage" ("userId", "day", "kind", "count") VALUES (${userId}, ${day}, ${kind}, 1)
    ON CONFLICT ("userId", "day", "kind") DO UPDATE SET "count" = "AiUsage"."count" + 1
    RETURNING "count"`;
  if (rows[0].count <= dailyLimit(kind)) return null;
  return NextResponse.json(
    { error: "Has arribat al límit d'ús de la IA d'avui. Torna-ho a provar demà o fes-ho a mà." },
    { status: 429 }
  );
}
