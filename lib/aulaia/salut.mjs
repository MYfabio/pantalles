// «Estic viva»: respon amb la versió publicada, per comprovar que cada publicació ha sortit.
// Peça de la caixa: NO l'editeu dins d'una app.
export function salut(app, { env = process.env } = {}) {
  return { ok: true, app, versio: (env.RAILWAY_GIT_COMMIT_SHA || "").slice(0, 7) || null };
}
