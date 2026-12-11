import { describe, expect, it } from 'vitest';
import { Rng } from '../../lib/rng';
import { generateExam, difficultyBag, distributeTopics } from '../generator';
import { validateQuestion } from '../validate';
import type { Difficulty, ExamConfig, TopicId } from '../../types';

const ALL: TopicId[] = ['prismas-cilindros', 'piramides-cones', 'troncos', 'graficos-tabelas', 'tendencia-central'];

const baseConfig: ExamConfig = { mode: 'misto', topics: ALL, timed: true };

describe('distribuição de questões', () => {
  it('com cinco assuntos usa o padrão 2+2+2+2+2', () => {
    const slots = distributeTopics(ALL);
    const counts = ALL.map((t) => [t, slots.filter((s) => s === t).length] as const);
    for (const [, count] of counts) expect(count).toBe(2);
    expect(slots).toHaveLength(10);
  });

  it('redistribui quando o aluno escolhe menos assuntos', () => {
    expect(distributeTopics(['troncos', 'tendencia-central'])).toHaveLength(10);
    const two = distributeTopics(['troncos', 'tendencia-central']);
    expect(two.filter((t) => t === 'troncos')).toHaveLength(5);
    const three = distributeTopics(['prismas-cilindros', 'troncos', 'graficos-tabelas']);
    expect(three).toHaveLength(10);
    expect(new Set(three).size).toBe(3);
    const one = distributeTopics(['tendencia-central']);
    expect(one.every((t) => t === 'tendencia-central')).toBe(true);
  });

  it('modo misto tem 3 fáceis, 4 intermediárias e 3 difíceis', () => {
    const rng = new Rng(11);
    const bag = difficultyBag('misto', rng);
    const count = (d: Difficulty) => bag.filter((x) => x === d).length;
    expect(count('facil')).toBe(3);
    expect(count('intermediario')).toBe(4);
    expect(count('dificil')).toBe(3);
  });
});

describe('montagem do simulado', () => {
  it('sempre entrega exatamente 10 questões válidas e diferentes', () => {
    const used: string[] = [];
    const issues: string[] = [];
    for (let exam = 0; exam < 40; exam++) {
      const result = generateExam(baseConfig, used, 1000 + exam);
      expect(result.questions).toHaveLength(10);
      expect(new Set(result.questions.map((q) => q.signature)).size).toBe(10);
      for (const q of result.questions) {
        issues.push(...validateQuestion(q));
        used.push(q.signature);
      }
    }
    expect(issues.slice(0, 10)).toEqual([]);
    expect(used).toHaveLength(400);
  });

  it('não repete questões do simulado imediatamente anterior', () => {
    const first = generateExam(baseConfig, [], 2024);
    const used = first.questions.map((q) => q.signature);
    const second = generateExam(baseConfig, used, 2025);
    const overlap = second.questions.filter((q) => used.includes(q.signature));
    expect(overlap).toHaveLength(0);
  });

  it('respeita a dificuldade escolhida', () => {
    for (const mode of ['facil', 'intermediario', 'dificil'] as const) {
      const result = generateExam({ ...baseConfig, mode }, [], 500);
      expect(result.questions.every((q) => q.difficulty === mode)).toBe(true);
    }
  });

  it('respeita a seleção personalizada de assuntos', () => {
    const topics: TopicId[] = ['piramides-cones', 'tendencia-central'];
    const result = generateExam({ ...baseConfig, topics }, [], 600);
    expect(result.questions).toHaveLength(10);
    expect(result.questions.every((q) => topics.includes(q.topic))).toBe(true);
  });

  it('funciona mesmo com muito histórico acumulado', () => {
    const used: string[] = [];
    for (let i = 0; i < 260; i++) {
      const r = generateExam(baseConfig, used, 5000 + i);
      expect(r.questions).toHaveLength(10);
      used.push(...r.questions.map((q) => q.signature));
    }
    const last = generateExam(baseConfig, used, 999999);
    expect(last.questions).toHaveLength(10);
    expect(last.reused).toBeLessThanOrEqual(10);
  });

  it('treino adaptativo concentra questões nos assuntos com mais erros', () => {
    const result = generateExam(
      { ...baseConfig, adaptive: true },
      [],
      777,
      { topicWeights: { troncos: 6, 'tendencia-central': 4, 'prismas-cilindros': 0.1, 'piramides-cones': 0.1, 'graficos-tabelas': 0.1 } },
    );
    expect(result.questions).toHaveLength(10);
    const focus = result.questions.filter((q) => q.topic === 'troncos' || q.topic === 'tendencia-central');
    expect(focus.length).toBeGreaterThanOrEqual(6);
  });
});
