import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Arredonda `d` casas sem ruído binário (12.000000002 -> 12). */
export function round(value: number, d = 2): number {
  if (!Number.isFinite(value)) return value;
  const f = 10 ** d;
  return Math.round((value + Number.EPSILON) * f) / f;
}

/** Formata em padrão brasileiro, cortando zeros desnecessários. */
export function fmt(value: number, d = 2): string {
  let r = round(value, d);
  if (Object.is(r, -0) || Math.abs(r) < 10 ** -d / 2) r = 0;
  const decimals = Number.isInteger(r) ? 0 : Math.min(d, maxDecimals(r));
  return r.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(decimals, 0),
  });
}

function maxDecimals(value: number): number {
  const text = String(round(value, 6));
  const idx = text.indexOf('.');
  return idx < 0 ? 0 : text.length - idx - 1;
}

/** Formata dinheiro em reais. */
export function money(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Fração reduzida "a/b" de inteiros. */
export function fraction(n: number, d: number): string {
  const g = gcd(n, d);
  const nn = Math.round(n / g);
  const dd = Math.round(d / g);
  return dd === 1 ? String(nn) : `${nn}/${dd}`;
}

/** Tempo em mm:ss (ou h:mm:ss). */
export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/** Converte litros amigáveis: múltiplos de 1000 viram "mil litros". */
export function litersLabel(liters: number): string {
  if (liters >= 1000 && Number.isInteger(liters / 100) && liters % 100 === 0) {
    return `${fmt(liters / 1000, 2)} mil litros`;
  }
  return `${fmt(liters, 1)} litros`;
}

/** "2 alunos" / "1 aluno" */
export function plural(count: number, one: string, many: string): string {
  return `${fmt(count, 0)} ${count === 1 ? one : many}`;
}
