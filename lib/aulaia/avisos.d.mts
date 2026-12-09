export type TipusAvis = "alta.solicitud" | "alta.validada" | "baixa" | "rol.canvi" | "error";
export type RolComu = "alumne" | "docent" | "coordinacio" | "admin" | "altre";
export type Avis = { tipus: TipusAvis; centre?: string | null; datos?: Record<string, string | number | boolean | null> };
export declare const TIPUS: TipusAvis[];
export declare function rolComu(rol: unknown): RolComu;
export declare function dominiDe(correu: unknown): string | null;
export declare function creaAvisos(app: string, opcions?: { env?: Record<string, string | undefined>; fetch?: typeof fetch; ara?: () => Date }): (avis: Avis) => Promise<boolean>;
