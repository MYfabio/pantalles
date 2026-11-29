-- Cupo diari de la IA: nomes recomptes per persona i dia.
CREATE TABLE IF NOT EXISTS "AiUsage" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AiUsage_pkey" PRIMARY KEY ("userId","day","kind")
);
