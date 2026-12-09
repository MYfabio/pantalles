export type OrdreAlta = { id_alta: string; centre: string; idioma: "ca" | "es"; usuari: { nom: string; email: string } };
export declare function llegirOrdreAlta(cos: string, signatura: string | null | undefined, opcions?: { env?: Record<string, string | undefined>; ara?: () => Date }):
  { ok: true; ordre: OrdreAlta } | { ok: false; codi: number; motiu: string };
