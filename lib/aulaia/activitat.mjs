// Informe d'activitat cap a aulaia.cat (aulaia-cat/docs/informe-activitat.md). Només xifres.
// L'app posa les consultes; la caixa agrupa els dominis petits i envia.
// Peça de la caixa: NO l'editeu dins d'una app.
const URL_INFORME = "https://www.aulaia.cat/api/activitat";
const MINIM = 3;

/** Els dominis amb menys de 3 actius al dia (i la gent sense centre) van a «altres». */
export function agruparPetits(files) {
  const grans = [];
  const altres = { domini: "altres", actiusHora: 0, actiusDia: 0 };
  const ia = new Map();
  let hiHaAltres = false;
  for (const f of files) {
    if (f.domini && f.domini !== "altres" && f.actiusDia >= MINIM) {
      const fila = { domini: f.domini.toLowerCase(), actiusHora: f.actiusHora, actiusDia: f.actiusDia };
      if (f.ia?.length) fila.ia = f.ia;
      grans.push(fila);
      continue;
    }
    hiHaAltres = true;
    altres.actiusHora += f.actiusHora;
    altres.actiusDia += f.actiusDia;
    for (const m of f.ia ?? []) {
      const s = ia.get(m.model) ?? { model: m.model };
      for (const k of ["entrada", "sortida", "cauLectura", "cauEscriptura"]) if (m[k] !== undefined) s[k] = (s[k] ?? 0) + m[k];
      ia.set(m.model, s);
    }
  }
  if (ia.size) altres.ia = [...ia.values()];
  return hiHaAltres ? [...grans, altres] : grans;
}

/** `inici`: Date amb l'inici d'una hora tancada. No llança mai. */
export async function enviarInforme(app, inici, files, { env = process.env, fetch: envia = globalThis.fetch } = {}) {
  const clau = env.AULAIA_ACTIVITAT_CLAU;
  if (!clau) return "sense-clau";
  try {
    if (!files.some((f) => f.actiusHora > 0 || f.ia?.length)) return "sense-activitat";
    const r = await envia(env.AULAIA_ACTIVITAT_URL || URL_INFORME, {
      method: "POST",
      headers: { Authorization: `Bearer ${clau}`, "Content-Type": "application/json" },
      body: JSON.stringify({ versio: 1, app, hora: inici.toISOString(), dominis: agruparPetits(files) }),
      signal: AbortSignal.timeout(5000),
    });
    return r.ok ? "enviat" : "rebutjat";
  } catch {
    return "error";
  }
}
