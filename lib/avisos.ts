// Avisos a n8n: la lògica és a la caixa comuna (./aulaia, no s'edita aquí).
import { creaAvisos } from "./aulaia/avisos.mjs";

export { dominiDe, rolComu, type Avis, type RolComu, type TipusAvis } from "./aulaia/avisos.mjs";
export const enviarAvis = creaAvisos("kiosko");
