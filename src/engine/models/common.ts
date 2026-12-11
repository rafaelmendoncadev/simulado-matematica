import type { Rng } from '../../lib/rng';
import type { Difficulty, Question, Solution, TopicId } from '../../types';

/** Um gerador procedural: modelo matemático + contexto + valores aleatórios. */
export interface Gen {
  id: string;
  topic: TopicId;
  difficulty: Difficulty;
  make: (rng: Rng) => Question;
}

/** Constrói a resolução comentada de forma legível. */
export function solution(parts: {
  formulaName: string;
  formulaTex: string;
  concept: string;
  substitutionTex: string;
  steps: string[];
  resultTex: string;
  pitfalls: string[];
  tip: string;
}): Solution {
  return {
    formulaName: parts.formulaName,
    formulaTex: parts.formulaTex,
    concept: parts.concept,
    substitutionTex: parts.substitutionTex,
    steps: parts.steps.map((text) => ({ text })),
    resultTex: parts.resultTex,
    pitfalls: parts.pitfalls,
    tip: parts.tip,
  };
}

export const NAMES = [
  'Ana',
  'Bruno',
  'Carla',
  'Diego',
  'Eduarda',
  'Felipe',
  'Gabriela',
  'Heitor',
  'Isabela',
  'João',
  'Karina',
  'Lucas',
  'Mariana',
  'Otávio',
  'Paula',
  'Rafael',
  'Sofia',
  'Thiago',
  'Valentina',
  'Yasmin',
];

export const CITIES = [
  'Campinas',
  'Recife',
  'Curitiba',
  'Salvador',
  'Fortaleza',
  'Belo Horizonte',
  'Porto Alegre',
  'Manaus',
  'Goiânia',
  'Natal',
];

export const SCHOOLS = [
  'Escola Estadual Marechal Rondon',
  'Colégio Horizonte',
  'Escola Técnica do Vale',
  'Instituto Santa Clara',
  'Colégio Bandeirantes',
];

/** Ordem aleatória ajuda a não sempre começar pelo mesmo contexto. */
export function shuffledPool<T>(rng: Rng, pool: readonly T[]): T[] {
  return rng.shuffle(pool);
}

/** Converte cm³ em litros com duas casas. */
export const cm3ToLiters = (cm3: number) => cm3 / 1000;

/** 1 m³ = 1000 L */
export const m3ToLiters = (m3: number) => m3 * 1000;

/** Arredonda para inteiro mais próximo (meio para cima). */
export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}

/** Garante que uma lista de números seja inteira e positiva. */
export function positiveInts(rng: Rng, count: number, min: number, max: number): number[] {
  return Array.from({ length: count }, () => rng.int(min, max));
}

/** Média, mediana e moda compartilhadas com os geradores e os testes. */
export function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

export function modes(values: number[]): { values: number[]; kind: 'unica' | 'multimodal' | 'nenhuma' } {
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  const max = Math.max(...freq.values());
  if (max === 1) return { values: [], kind: 'nenhuma' };
  const winners = [...freq.entries()].filter(([, c]) => c === max).map(([v]) => v).sort((a, b) => a - b);
  return { values: winners, kind: winners.length > 1 ? 'multimodal' : 'unica' };
}

export function frequency(values: number[]): Map<number, number> {
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  return freq;
}

/** Percentual de um valor sobre um total, já arredondado. */
export function percent(part: number, total: number, dec = 1): number {
  return Math.round((part / total) * 1000 * 10 ** dec) / 10 ** dec;
}

/** Tripla pitagórica inteira útil para o cone reto (r, h, g). */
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
    [12, 16],
    [15, 20],
  ];
  const [a, b] = rng.pick(triples);
  return { r: a, h: b, g: Math.round(Math.hypot(a, b)) };
}

/**
 * Tripla que satisfaz ap² = h² + (ℓ/2)²: garante pirâmide geometricamente
 * possível, com apótema da face maior que a altura.
 */
export function pythagoreanApothem(rng: Rng): { a: number; h: number; ap: number } {
  const { r, h, g } = pythagoreanPair(rng);
  return { a: r, h, ap: g };
}

/** Converte "cm³", "m²", "%" e "R$" em LaTeX seguro dentro do modo matemático. */
export function unitTex(unit: string): string {
  const sup = unit.includes('²') ? '2' : unit.includes('³') ? '3' : '';
  const body = unit.replace(/[²³]/g, '').replace(/%/g, '\\%').replace(/\$/g, '\\$').trim();
  if (!body) return '';
  return `\\text{${body}}${sup ? `^{${sup}}` : ''}`;
}
