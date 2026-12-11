import { centralGens } from './central';
import { chartsGens } from './charts';
import { frustumsGens } from './frustums';
import { prismsCylindersGens } from './prisms';
import { pyramidsConesGens } from './pyramids';
import type { Gen } from './common';

/** Registro completo de modelos procedurais disponíveis. */
export const REGISTRY: Gen[] = [
  ...prismsCylindersGens,
  ...pyramidsConesGens,
  ...frustumsGens,
  ...chartsGens,
  ...centralGens,
];

export const ALL_GENS = REGISTRY;

export function gensFor(topic: string, difficulty?: string): Gen[] {
  return REGISTRY.filter((g) => g.topic === topic && (difficulty ? g.difficulty === difficulty : true));
}

/** Estimativa do espaço de combinações (usada na home e nos testes). */
export function combinationSpace(): number {
  return REGISTRY.length * 240;
}

export type { Gen };
