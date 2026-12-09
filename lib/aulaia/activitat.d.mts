export type Tokens = { model: string; entrada: number; sortida: number; cauLectura?: number; cauEscriptura?: number };
export type FilaDomini = { domini: string | null; actiusHora: number; actiusDia: number; ia?: Tokens[] };
export declare function agruparPetits(files: FilaDomini[]): FilaDomini[];
export declare function enviarInforme(app: string, inici: Date, files: FilaDomini[], opcions?: { env?: Record<string, string | undefined>; fetch?: typeof fetch }):
  Promise<"sense-clau" | "sense-activitat" | "enviat" | "rebutjat" | "error">;
