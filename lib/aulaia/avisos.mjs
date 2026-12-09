// Avisos a n8n: contracte comú d'aulaia.cat (aulaia-cat/docs/endoll-comu.md).
// Peça de la caixa: NO l'editeu dins d'una app; canvieu-la a aulaia-caixa.
import { createHmac } from "node:crypto";

export const TIPUS = ["alta.solicitud", "alta.validada", "baixa", "rol.canvi", "error"];
const TEMPS_MAXIM_MS = 3000;

const ROLS_COMUNS = {
  student: "alumne", alumne: "alumne", alumna: "alumne", alumnat: "alumne",
  teacher: "docent", docent: "docent", docent_aula: "docent", bibliotecari: "docent", professor: "docent", responsable_taller: "docent",
  coord: "coordinacio", school_coord: "coordinacio", coordinador: "coordinacio", coordinadora: "coordinacio", coordinacio: "coordinacio", direccio: "coordinacio",
  superadmin: "admin", admin: "admin", administrador: "admin", administradora: "admin", admin_centre: "admin",
};

export function rolComu(rol) {
  const clau = String(rol ?? "").trim().toLowerCase();
  return Object.hasOwn(ROLS_COMUNS, clau) ? ROLS_COMUNS[clau] : "altre";
}

/** Només el domini del correu, mai el correu sencer. */
export function dominiDe(correu) {
  const text = String(correu ?? "").trim().toLowerCase();
  const arrova = text.lastIndexOf("@");
  if (arrova < 1) return null;
  const domini = text.slice(arrova + 1);
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domini) ? domini : null;
}

// Xarxa de seguretat: res que sembli un correu surt de l'app.
const net = (v) => v === null || typeof v === "boolean" || Number.isFinite(v)
  || (typeof v === "string" && v.length <= 60 && !v.includes("@"));

/** enviarAvis no llança mai: torna false si no pot enviar. */
export function creaAvisos(app, { env = process.env, fetch: envia = (...a) => globalThis.fetch(...a), ara = () => new Date() } = {}) {
  if (!/^[a-z0-9-]+$/.test(app)) throw new Error("creaAvisos: cal l'slug de l'app");
  return async function enviarAvis({ tipus, centre = null, datos = {} } = {}) {
    try {
      const url = env.N8N_WEBHOOK_URL;
      const secret = env.AULAIA_WEBHOOK_SECRET;
      if (!url || !secret || !TIPUS.includes(tipus)) return false;
      if (centre !== null && !/^[a-z0-9.-]+$/i.test(centre)) return false;
      if (!Object.values(datos).every(net)) return false;
      const cos = JSON.stringify({ app, tipus, centre, datos, data: ara().toISOString() });
      const resposta = await envia(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Aulaia-Signature": createHmac("sha256", secret).update(cos).digest("hex") },
        body: cos,
        signal: AbortSignal.timeout(TEMPS_MAXIM_MS),
      });
      return resposta.ok;
    } catch {
      return false;
    }
  };
}
