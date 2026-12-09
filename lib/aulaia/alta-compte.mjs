// Alta de compte: comprova l'ordre signada del panell (aulaia-cat/docs/alta-compte-automatica.md).
// L'app només ha de crear el compte, amb el rol MÍNIM de docent i sense ficar ningú en un centre existent.
// Peça de la caixa: NO l'editeu dins d'una app.
import { createHmac, timingSafeEqual } from "node:crypto";

const CADUCA_MS = 5 * 60 * 1000;

/** `cos`: el text tal com arriba. Torna { ok: true, ordre } o { ok: false, codi, motiu }. */
export function llegirOrdreAlta(cos, signatura, { env = process.env, ara = () => new Date() } = {}) {
  const no = (codi, motiu) => ({ ok: false, codi, motiu });
  const secret = env.AULAIA_WEBHOOK_SECRET;
  if (!secret) return no(503, "sense-secret");
  const bona = createHmac("sha256", secret).update(cos).digest();
  const rebuda = /^[0-9a-f]{64}$/i.test(signatura ?? "") ? Buffer.from(signatura, "hex") : null;
  if (!rebuda || !timingSafeEqual(bona, rebuda)) return no(401, "signatura");
  let o;
  try { o = JSON.parse(cos); } catch { return no(400, "json"); }
  const quan = Date.parse(o?.data);
  if (!Number.isFinite(quan) || Math.abs(ara().getTime() - quan) > CADUCA_MS) return no(401, "caducada");
  const email = String(o?.usuari?.email ?? "").trim().toLowerCase();
  const nom = String(o?.usuari?.nom ?? "").trim().slice(0, 120);
  if (typeof o.id_alta !== "string" || !nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no(400, "format");
  return { ok: true, ordre: { id_alta: o.id_alta, centre: String(o.centre ?? "").slice(0, 160), idioma: o.idioma === "es" ? "es" : "ca", usuari: { nom, email } } };
}
