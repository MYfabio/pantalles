"use client";
import { useEffect, useState } from "react";

const RESINCRONITZA_MS = 10 * 60 * 1000;
const REINTENT_MS = 30 * 1000;

/**
 * L'hora actual segons el servidor, actualitzada cada segon.
 *
 * Molts reproductors tenen el rellotge malament. Es demana l'hora al servidor i
 * es compta a partir d'allà amb performance.now(), que no canvia encara que
 * algú toqui l'hora de l'aparell. Sense resposta del servidor es fa servir la
 * de l'aparell, i si la xarxa cau després es continua des de l'última bona.
 */
export function useHoraServidor(): Date | null {
  const [ara, setAra] = useState<Date | null>(null);

  useEffect(() => {
    let cancellat = false;
    let base: number | null = null; // hora del servidor quan performance.now() era 0
    let espera: ReturnType<typeof setTimeout>;

    const pinta = () => {
      if (!cancellat) setAra(new Date(base === null ? Date.now() : base + performance.now()));
    };

    const sincronitza = async () => {
      let correcte = false;
      try {
        const inici = performance.now();
        const res = await fetch("/api/time", { cache: "no-store" });
        const fi = performance.now();
        const { now } = await res.json();
        if (res.ok && typeof now === "number") {
          // La resposta surt del servidor, aproximadament, a mig camí.
          base = now - (inici + fi) / 2;
          correcte = true;
        }
      } catch {
        // Sense xarxa: es manté l'última hora bona.
      }
      if (cancellat) return;
      pinta();
      espera = setTimeout(sincronitza, correcte ? RESINCRONITZA_MS : REINTENT_MS);
    };

    sincronitza();
    // Fins a la primera resposta es veu "--:--" en lloc d'una hora dubtosa,
    // però no més de 5 segons.
    const interval = setInterval(() => {
      if (base !== null || performance.now() - muntat > 5000) pinta();
    }, 1000);
    const muntat = performance.now();

    return () => {
      cancellat = true;
      clearTimeout(espera);
      clearInterval(interval);
    };
  }, []);

  return ara;
}
