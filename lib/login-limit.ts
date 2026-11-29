/**
 * Comptador d'intents fallits en memòria (l'app corre en una sola instància).
 * Es limita per correu i adreça, i per adreça sola; mai només per correu, perquè
 * algú de fora no pugui deixar l'administració sense entrar.
 */
const WINDOW_MS = 15 * 60 * 1000;
export const MAX_PER_ACCOUNT = 8;
export const MAX_PER_ADDRESS = 40;

const failures = new Map<string, { count: number; resetAt: number }>();

function count(key: string, now: number) {
  const entry = failures.get(key);
  if (!entry || entry.resetAt <= now) {
    failures.delete(key);
    return 0;
  }
  return entry.count;
}

function keys(email: string, address: string) {
  return [`c:${email.trim().toLowerCase()}|${address}`, `a:${address}`] as const;
}

export function loginLocked(email: string, address: string, now = Date.now()) {
  const [account, ip] = keys(email, address);
  return count(account, now) >= MAX_PER_ACCOUNT || count(ip, now) >= MAX_PER_ADDRESS;
}

export function loginFailed(email: string, address: string, now = Date.now()) {
  // El mapa no ha de créixer sense fi si algú prova correus a l'atzar.
  if (failures.size > 5000) failures.clear();
  for (const key of keys(email, address)) {
    failures.set(key, { count: count(key, now) + 1, resetAt: now + WINDOW_MS });
  }
}

export function loginSucceeded(email: string, address: string) {
  failures.delete(keys(email, address)[0]);
}
