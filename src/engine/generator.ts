import { Rng, randomSeed } from '../lib/rng';
import { TOPICS } from '../types';
import type { Difficulty, ExamConfig, Question, TopicId } from '../types';
import { gensFor } from './models';
import { validateQuestion } from './validate';

const DIFFS: Difficulty[] = ['facil', 'intermediario', 'dificil'];
export const QUESTIONS_PER_EXAM = 10;

export interface GenerateReport {
  questions: Question[];
  issues: string[];
  seed: number;
  reused: number;
}

/** Distribui as 10 questões entre os assuntos escolhidos. */
export function distributeTopics(topics: TopicId[], total = QUESTIONS_PER_EXAM): TopicId[] {
  if (!topics.length) topics = TOPICS.map((t) => t.id);
  const base = Math.floor(total / topics.length);
  const rest = total % topics.length;
  const out: TopicId[] = [];
  topics.forEach((topic, i) => {
    const count = base + (i < rest ? 1 : 0);
    for (let k = 0; k < count; k++) out.push(topic);
  });
  return out.slice(0, total);
}

/** Sacola de dificuldades: misto = 3 fáceis, 4 intermediárias, 3 difíceis. */
export function difficultyBag(mode: ExamConfig['mode'], rng: Rng): Difficulty[] {
  if (mode !== 'misto') return Array.from({ length: QUESTIONS_PER_EXAM }, () => mode);
  const bag: Difficulty[] = [
    ...Array<Difficulty>(3).fill('facil'),
    ...Array<Difficulty>(4).fill('intermediario'),
    ...Array<Difficulty>(3).fill('dificil'),
  ];
  return rng.shuffle(bag);
}

export interface GenerateOptions {
  /** Pesos por assunto para o treino adaptativo. */
  topicWeights?: Partial<Record<TopicId, number>>;
  /** Pesos por dificuldade (prioriza onde o aluno mais erra). */
  difficultyWeights?: Partial<Record<Difficulty, number>>;
  verbose?: boolean;
}

/** Monta um simulado de exatamente 10 questões, sem repetir assinaturas. */
export function generateExam(
  config: ExamConfig,
  usedSignatures: string[] = [],
  seed = randomSeed(),
  options: GenerateOptions = {},
): GenerateReport {
  const rng = new Rng(seed);
  const used = new Set(usedSignatures);
  const issues: string[] = [];
  let reused = 0;

  const chosen = config.topics.length ? config.topics : TOPICS.map((t) => t.id);
  let slots = distributeTopics(chosen);

  if (options.topicWeights) {
    slots = pickWeightedSlots(options.topicWeights, rng);
  }

  const bag = options.difficultyWeights
    ? Array.from({ length: QUESTIONS_PER_EXAM }, () =>
        rng.weighted(
          DIFFS.map((d) => ({ value: d, weight: options.difficultyWeights?.[d] ?? 1 })),
        ),
      )
    : difficultyBag(config.mode, rng);

  const questions: Question[] = [];
  const inExam = new Set<string>();
  const modelCount = new Map<string, number>();
  const blacklist = new Set<string>();

  for (let i = 0; i < QUESTIONS_PER_EXAM; i++) {
    const topic = slots[i]!;
    const difficulty = bag[i] ?? 'intermediario';
    const question = makeFresh(rng, topic, difficulty, used, inExam, modelCount, blacklist, issues, options);
    if (question) {
      questions.push(question);
      used.add(question.signature);
      inExam.add(question.signature);
      modelCount.set(question.modelId, (modelCount.get(question.modelId) ?? 0) + 1);
    }
  }

  // Última barreira: se algum slot falhou, completa sem a restrição de histórico.
  let rescue = 0;
  while (questions.length < QUESTIONS_PER_EXAM && rescue < 60) {
    rescue++;
    const pool = gensFor(chosen[rescue % chosen.length] ?? chosen[0]!);
    const gen = rng.pick(pool);
    const q = gen.make(rng);
    if (validateQuestion(q).length || inExam.has(q.signature)) continue;
    if (used.has(q.signature)) reused++;
    questions.push(q);
    inExam.add(q.signature);
  }

  return { questions: rng.shuffle(questions).slice(0, QUESTIONS_PER_EXAM), issues, seed, reused };
}

function makeFresh(
  rng: Rng,
  topic: TopicId,
  difficulty: Difficulty,
  used: Set<string>,
  inExam: Set<string>,
  modelCount: Map<string, number>,
  blacklist: Set<string>,
  issues: string[],
  options: GenerateOptions,
): Question | null {
  let current = difficulty;
  for (let attempt = 0; attempt < 90; attempt++) {
    let pool = gensFor(topic, current).filter((g) => !blacklist.has(g.id));
    if (!pool.length) pool = gensFor(topic).filter((g) => !blacklist.has(g.id));
    if (!pool.length) pool = gensFor(topic);
    if (!pool.length) return null;

    const fresh = pool.filter((g) => (modelCount.get(g.id) ?? 0) < 2);
    const gen = rng.pick(fresh.length ? fresh : pool);

    let question: Question;
    try {
      question = gen.make(rng);
    } catch (error) {
      issues.push(`${gen.id}: exceção ${(error as Error).message}`);
      continue;
    }

    const problems = validateQuestion(question);
    if (problems.length) {
      issues.push(...problems);
      if (options.verbose) console.warn('[validate]', problems);
      continue;
    }
    if (used.has(question.signature) || inExam.has(question.signature)) {
      // Mesmo modelo, novos números: tenta de novo com parâmetros diferentes.
      if (attempt > 40) blacklist.add(gen.id);
      continue;
    }
    return question;
  }
  return null;
}

/** Seleciona os assuntos das 10 questões conforme o peso de dificuldade. */
function pickWeightedSlots(weights: Partial<Record<TopicId, number>>, rng: Rng): TopicId[] {
  const entries = TOPICS.map((t) => ({ value: t.id, weight: Math.max(0.05, weights[t.id] ?? 0.05) })).filter(
    (e) => e.weight > 0.06,
  );
  const pool = entries.length ? entries : TOPICS.map((t) => ({ value: t.id, weight: 1 }));
  const out: TopicId[] = [];
  // Garante ao menos uma questão de cada assunto pesado.
  for (const item of pool) out.push(item.value);
  while (out.length < QUESTIONS_PER_EXAM) out.push(rng.weighted(pool));
  return rng.shuffle(out).slice(0, QUESTIONS_PER_EXAM);
}

/** Quantidade estimada de questões distintas disponíveis (para a home). */
export function engineStats() {
  const byTopic = TOPICS.map((topic) => ({
    id: topic.id,
    models: gensFor(topic.id).length,
    byDifficulty: DIFFS.map((d) => ({ d, count: gensFor(topic.id, d).length })),
  }));
  return byTopic;
}
