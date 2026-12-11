/** Les pantalles són de centres d'aquí: la seva hora no depèn del reproductor. */
export const FUS_HORARI = "Europe/Madrid";

const formatHora = new Intl.DateTimeFormat("ca-ES", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: FUS_HORARI,
});

const formatData = new Intl.DateTimeFormat("ca-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: FUS_HORARI,
});

export const textHora = (d: Date) => formatHora.format(d);
export const textData = (d: Date) => formatData.format(d);

/** Mil·lisegons que el fus va per davant d'UTC en un instant donat. */
function desfasament(instant: number): number {
  const p: Record<string, number> = {};
  new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
    timeZone: FUS_HORARI,
  })
    .formatToParts(new Date(instant))
    .forEach((x) => {
      p[x.type] = Number(x.value);
    });
  const local = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return local - Math.floor(instant / 1000) * 1000;
}

/**
 * Instant en què comença un dia (YYYY-MM-DD) a l'hora d'aquí; `diesMes` suma
 * dies. El canvi d'hora és de matinada, mai a mitjanit, i per això n'hi ha prou
 * de mirar el desfasament un sol cop, a l'hora UTC aproximada.
 */
export function iniciDelDia(dia: string, diesMes = 0): Date {
  const utc = Date.parse(`${dia}T00:00:00.000Z`) + diesMes * 24 * 60 * 60 * 1000;
  if (isNaN(utc)) return new Date(NaN);
  return new Date(utc - desfasament(utc - 2 * 60 * 60 * 1000));
}
