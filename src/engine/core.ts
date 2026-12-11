import { Rng, hashString } from '../lib/rng';
import { fmt, round } from '../lib/utils';
import type {
  Difficulty,
  Figure,
  Question,
  QuestionOption,
  Solution,
  TopicId,
  Value,
} from '../types';

/* =========================================================================
   Valores
   ========================================================================= */

export const num = (v: number, unit?: string, dec?: number): Value => ({ t: 'num', v, unit, dec });
export const piV = (k: number, unit?: string): Value => ({ t: 'pi', k, unit });
/** Fração do coeficiente de π: representa (n/d)·π. */
export const fracV = (n: number, d: number, unit?: string): Value => ({ t: 'frac', n, d, unit });
export const textV = (s: string): Value => ({ t: 'text', s });
export const moneyV = (v: number): Value => ({ t: 'money', v });

/**
 * Converte um Value em número real (aproximado quando há π).
 * Obs.: `frac` representa a fração do coeficiente de π, isto é (n/d)π.
 */
export function numeric(value: Value): number {
  switch (value.t) {
    case 'num':
      return value.v;
    case 'pi':
      return value.k * Math.PI;
    case 'frac':
      return (value.n / value.d) * Math.PI;
    case 'money':
      return value.v;
    default:
      return Number.NaN;
  }
}

/** Texto da alternativa, em padrão brasileiro. */
export function valueLabel(value: Value): string {
  const u = 'unit' in value && value.unit ? ` ${value.unit}` : '';
  switch (value.t) {
    case 'num':
      return `${fmt(value.v, value.dec ?? 2)}${u}`;
    case 'pi': {
      const k = round(value.k, value.dec ?? 2);
      const coeff = k === 1 ? '' : fmt(k, value.dec ?? 2);
      return `${coeff}π${u}`;
    }
    case 'frac': {
      const [n, d] = reduce(value.n, value.d);
      return d === 1 ? `${n}π${u}` : `${n}/${d}π${u}`;
    }
    case 'text':
      return value.s;
    case 'money':
      return `R$ ${fmt(value.v, 2)}`;
  }
}

function reduce(n: number, d: number): [number, number] {
  const g = gcdInt(n, d);
  return [n / g, d / g];
}

function gcdInt(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** LaTeX do valor, para o gabarito. */
export function valueTex(value: Value): string {
  const u = 'unit' in value && value.unit ? ` ${texUnit(value.unit)}` : '';
  switch (value.t) {
    case 'num':
      return `${fmt(value.v, value.dec ?? 2)}${u}`;
    case 'pi':
      return `${value.k === 1 ? '' : fmt(round(value.k, 2))}\\pi${u}`;
    case 'frac': {
      const [n, d] = reduce(value.n, value.d);
      return d === 1 ? `${n}\\pi${u}` : `\\frac{${n}}{${d}}\\pi${u}`;
    }
    case 'text':
      return `\\text{${texSafe(value.s)}}`;
    case 'money':
      return `\\text{R\\$ }${fmt(value.v, 2)}`;
  }
}

export function texSafe(text: string): string {
  return text
    .replace(/[²³]/g, '')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/[_&#]/g, ' ');
}

/** Converte "cm³", "m²", "%" e "R$" em LaTeX seguro. */
export function texUnit(unit: string): string {
  const sup = unit.includes('²') ? '2' : unit.includes('³') ? '3' : '';
  const body = texSafe(unit);
  if (!body) return '';
  return `\\text{${body}}${sup ? `^{${sup}}` : ''}`;
}

/* =========================================================================
   Decisão sobre π
   ========================================================================= */

export type PiStyle = 'exact' | 'approx';

/**
 * Escolhe entre manter π na resposta ou usar π = 3,14.
 * Só mantém π quando o coeficiente é inteiro ou meio-inteiro (resposta limpa).
 */
export function choosePiStyle(rng: Rng, coeff: number, allowExact = true): PiStyle {
  const clean = Number.isInteger(round(coeff, 3)) || Math.abs(coeff * 2 - Math.round(coeff * 2)) < 1e-9;
  if (!allowExact || !clean) return 'approx';
  return rng.chance(0.5) ? 'exact' : 'approx';
}

export const PI_NOTE: Record<PiStyle, string> = {
  exact: 'Deixe a resposta em função de $\\pi$.',
  approx: 'Adote $\\pi = 3{,}14$.',
};

/** Monta o valor da resposta a partir do coeficiente de π. */
export function piValue(style: PiStyle, coeff: number, unit: string): Value {
  if (style === 'exact') {
    if (Math.abs(coeff * 2 - Math.round(coeff * 2)) < 1e-9 && !Number.isInteger(coeff)) {
      return fracV(Math.round(coeff * 2), 2, unit);
    }
    return piV(round(coeff, 4), unit);
  }
  return num(round(coeff * 3.14, 2), unit, 2);
}

/* =========================================================================
   Alternativas
   ========================================================================= */

export interface Distractor {
  value: Value;
  why: string;
}

/** Erro genérico usado quando falta distractor temático. */
const FALLBACK_WHY = 'Erro de conta na última etapa, comum quando se apressa na substituição.';

function perturb(value: Value, index: number): Value {
  switch (value.t) {
    case 'num': {
      const base = Math.abs(value.v) || 1;
      const step = round(base * 0.1, Math.max(1, (value.dec ?? 2))) || 0.1;
      return { ...value, v: round(value.v + step * (index % 2 === 0 ? 1 : -1) * (1 + index), 2) };
    }
    case 'pi': {
      const step = Math.max(1, round(Math.abs(value.k) * 0.1, 1));
      return { ...value, k: round(value.k + step * (index % 2 === 0 ? 1 : -1), 2) };
    }
    case 'frac':
      return { ...value, n: Math.max(1, value.n + (index % 2 === 0 ? 1 : -1)) };
    case 'text':
      return value;
    case 'money':
      return { ...value, v: round(value.v * (1 + 0.11 * (index % 2 === 0 ? 1 : -1)), 2) };
  }
}

/**
 * Constrói exatamente 5 alternativas: a correta + distratores plausíveis.
 * Garante rótulos distintos e embaralha a ordem.
 */
export function buildOptions(rng: Rng, answer: Value, distractors: Distractor[]): QuestionOption[] {
  const pool: { value: Value; why?: string }[] = [{ value: answer }];
  for (const d of distractors) {
    if (pool.length >= 5) break;
    pool.push({ value: d.value, why: d.why });
  }

  // Completa com variações mecânicas se faltarem distratores temáticos.
  const seeds = [1.25, 0.75, 1.1, 0.9, 2, 0.5];
  let si = 0;
  while (pool.length < 5 && si < seeds.length) {
    const factor = seeds[si++];
    const base = answer.t === 'num' || answer.t === 'pi' ? answer : distractors[0]?.value ?? answer;
    if (base.t === 'num') pool.push({ value: num(round(base.v * factor, base.dec ?? 2), base.unit, base.dec), why: FALLBACK_WHY });
    else if (base.t === 'pi') pool.push({ value: piV(round(base.k * factor, 2), base.unit), why: FALLBACK_WHY });
  }

  // Elimina rótulos repetidos ajustando o valor divergente.
  const seen = new Set<string>();
  const cleaned: { value: Value; why?: string; correct: boolean }[] = [];
  pool.forEach((item, idx) => {
    let value = item.value;
    let label = valueLabel(value);
    let guard = 0;
    while (seen.has(label) && guard < 8) {
      value = perturb(value, guard + 1 + idx);
      label = valueLabel(value);
      guard++;
    }
    if (seen.has(label)) return;
    seen.add(label);
    cleaned.push({ value, why: item.why, correct: idx === 0 });
  });

  // Última barreira: se algo escapou, gera rótulos numéricos espaçados.
  let filler = 1;
  while (cleaned.length < 5) {
    const base = cleaned[0].value;
    let value: Value;
    switch (base.t) {
      case 'num':
        value = num(round(base.v + filler * 0.7, 2), base.unit, base.dec);
        break;
      case 'pi':
        value = piV(round(base.k + filler, 2), base.unit);
        break;
      case 'frac':
        value = fracV(base.n + filler, base.d, base.unit);
        break;
      case 'money':
        value = moneyV(round(base.v + filler * 10, 2));
        break;
      default:
        value = textV(`${base.s} (variação ${filler})`);
    }
    let label = valueLabel(value);
    let guard = 0;
    while (seen.has(label) && guard < 12) {
      value = perturb(value, guard + 1);
      label = valueLabel(value);
      guard++;
    }
    if (seen.has(label)) continue;
    seen.add(label);
    cleaned.push({ value, why: FALLBACK_WHY, correct: false });
    filler++;
  }

  const ordered = cleaned.filter((c) => c.correct);
  if (ordered.length !== 1) {
    throw new Error(`Alternativas inválidas: ${ordered.length} corretas`);
  }

  const shuffled = rng.shuffle(cleaned);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  return shuffled.map((item, i) => ({
    letter: letters[i],
    label: valueLabel(item.value),
    value: item.value,
    correct: item.correct,
    why: item.why,
  }));
}

/* =========================================================================
   Rascunho -> Questão
   ========================================================================= */

export interface Draft {
  modelId: string;
  topic: TopicId;
  difficulty: Difficulty;
  statement: string;
  figure?: Figure;
  answer: Value;
  distractors: Distractor[];
  solution: Solution;
  /** Parâmetros que identificam a questão (usado na assinatura anti-repetição). */
  sig: string;
}

export function finalize(rng: Rng, draft: Draft): Question {
  const options = buildOptions(rng, draft.answer, draft.distractors);
  const signature = `${draft.modelId}|${draft.sig}`;
  return {
    id: `${draft.modelId}-${hashString(signature)}-${rng.int(1000, 9999)}`,
    signature,
    modelId: draft.modelId,
    topic: draft.topic,
    difficulty: draft.difficulty,
    statement: draft.statement.trim(),
    ...(draft.figure ? { figure: draft.figure } : {}),
    options,
    solution: draft.solution,
  };
}

/* =========================================================================
   Utilidades dos geradores
   ========================================================================= */

/** Área do círculo com π (coeficiente de π). */
export const circleAreaCoeff = (r: number) => r * r;
/** Área lateral do cilindro (coeficiente de π). */
export const cylLateralCoeff = (r: number, h: number) => 2 * r * h;
/** Volume do cilindro (coeficiente de π). */
export const cylVolumeCoeff = (r: number, h: number) => r * r * h;

/** Garante tripla pitagórica útil para cone (r, h, g). */
export function pythagoreanPair(rng: Rng): { r: number; h: number; g: number } {
  const triples: [number, number][] = [
    [3, 4],
    [4, 3],
    [6, 8],
    [8, 6],
    [5, 12],
    [9, 12],
    [12, 5],
    [8, 15],
  ];
  const [a, b] = rng.pick(triples);
  return { r: a, h: b, g: Math.round(Math.hypot(a, b)) };
}

/**
 * Tripla que satisfaz ap² = h² + (ℓ/2)², garantindo uma pirâmide
 * geometricamente possível (apótema da face maior que a altura).
 */
export function pythagoreanApothem(rng: Rng): { a: number; h: number; ap: number } {
  const { r, h, g } = pythagoreanPair(rng);
  return { a: r, h, ap: g };
}

/** Inteiro "redondo" para medidas: evita respostas com muitas casas. */
export function cleanMeasure(rng: Rng, min: number, max: number, allowed?: number[]): number {
  if (allowed) return rng.pick(allowed);
  return rng.int(min, max);
}

/** Lista "A, B e C" em português. */
export function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

/** Nome/objeto aleatório para dar variedade de contexto. */
export function pickContext<T extends { name: string }>(rng: Rng, pool: readonly T[]): T {
  return rng.pick(pool);
}
