import { describe, expect, it } from 'vitest';
import { Rng } from '../../lib/rng';
import { REGISTRY, gensFor } from '../models';
import { validateQuestion } from '../validate';
import { buildOptions, numeric, valueLabel } from '../core';
import type { Question } from '../../types';
import { prismsCylindersGens } from '../models/prisms';

const ITERATIONS = 220;

describe('validação matemática dos geradores', () => {
  it.each(REGISTRY.map((g) => [g.id, g] as const))('%s gera questões válidas em %i tentativas', (_id, gen) => {
    const rng = new Rng(12345 + gen.id.length * 7919);
    const problems: string[] = [];
    for (let i = 0; i < ITERATIONS; i++) {
      let q;
      try {
        q = gen.make(rng);
      } catch (error) {
        problems.push(`${gen.id}: ${(error as Error).message}`);
        continue;
      }
      problems.push(...validateQuestion(q));
    }
    expect(problems.slice(0, 12)).toEqual([]);
  });

  it('todos os modelos produzem 5 alternativas com uma única correta', () => {
    const rng = new Rng(99);
    for (const gen of REGISTRY) {
      for (let i = 0; i < 25; i++) {
        const q = gen.make(rng);
        expect(q.options).toHaveLength(5);
        expect(q.options.filter((o) => o.correct)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(5);
        expect(q.options.map((o) => o.letter).join('')).toBe('ABCDE');
      }
    }
  });

  it('nenhuma questão vaza NaN, undefined ou Infinity no texto', () => {
    const rng = new Rng(7);
    const bad: string[] = [];
    for (const gen of REGISTRY) {
      for (let i = 0; i < 60; i++) {
        const q = gen.make(rng);
        const text = [q.statement, ...q.options.map((o) => o.label), q.solution.concept, q.solution.resultTex, ...q.solution.steps.map((s) => s.text)]
          .join(' ');
        if (/NaN|undefined|Infinity|\[object/.test(text)) bad.push(`${gen.id}: ${text.slice(0, 160)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('respostas numéricas são sempre finitas e positivas em geometria', () => {
    const rng = new Rng(4242);
    for (const gen of [...prismsCylindersGens, ...gensFor('piramides-cones'), ...gensFor('troncos')]) {
      for (let i = 0; i < 80; i++) {
        const q = gen.make(rng);
        const correct = q.options.find((o) => o.correct)!;
        if (correct.value.t === 'text') continue;
        const value = numeric(correct.value);
        expect(Number.isFinite(value)).toBe(true);
        expect(value).toBeGreaterThan(0);
      }
    }
  });
});

describe('espaço de combinações', () => {
  it('gera grande variedade de assinaturas diferentes', () => {
    const rng = new Rng(2026);
    const signatures = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const gen = REGISTRY[i % REGISTRY.length]!;
      const q = gen.make(rng);
      signatures.add(q.signature);
    }
    expect(signatures.size).toBeGreaterThan(1200);
  });

  it('cada assunto tem modelos nos três níveis', () => {
    for (const topic of ['prismas-cilindros', 'piramides-cones', 'troncos', 'graficos-tabelas', 'tendencia-central']) {
      for (const difficulty of ['facil', 'intermediario', 'dificil']) {
        expect(gensFor(topic as never, difficulty as never).length, `${topic}/${difficulty}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('construção de alternativas', () => {
  it('elimina rótulos duplicados ajustando valores', () => {
    const rng = new Rng(5);
    const options = buildOptions(rng, { t: 'num', v: 10, unit: 'cm³', dec: 0 }, [
      { value: { t: 'num', v: 10, unit: 'cm³', dec: 0 }, why: 'a' },
      { value: { t: 'num', v: 10, unit: 'cm³', dec: 0 }, why: 'b' },
      { value: { t: 'num', v: 20, unit: 'cm³', dec: 0 }, why: 'c' },
      { value: { t: 'num', v: 30, unit: 'cm³', dec: 0 }, why: 'd' },
    ]);
    expect(new Set(options.map((o) => o.label)).size).toBe(5);
    expect(options.filter((o) => o.correct)).toHaveLength(1);
  });

  it('completa quando faltam distratores', () => {
    const rng = new Rng(6);
    const options = buildOptions(rng, { t: 'num', v: 48, unit: 'cm²', dec: 0 }, [
      { value: { t: 'num', v: 24, unit: 'cm²', dec: 0 }, why: 'metade' },
    ]);
    expect(options).toHaveLength(5);
  });

  it('rótulos usam π quando o valor é múltiplo de π', () => {
    expect(valueLabel({ t: 'pi', k: 12, unit: 'cm³' })).toBe('12π cm³');
    expect(valueLabel({ t: 'pi', k: 1, unit: 'cm²' })).toBe('π cm²');
    expect(valueLabel({ t: 'frac', n: 3, d: 2, unit: 'cm³' })).toBe('3/2π cm³');
    expect(valueLabel({ t: 'money', v: 2160 })).toBe('R$ 2.160');
  });
});

describe('matemática conferida de forma independente', () => {
  const pick = (id: string) => REGISTRY.find((g) => g.id === id)!;
  const correctOf = (q: Question) => q.options.find((o) => o.correct)!;
  /** O enunciado define se usamos π exato ou π = 3,14. */
  const piOf = (q: Question) => (/3\{,\}14|3,14/.test(q.statement) ? 3.14 : Math.PI);

  /** Lê uma medida da figura (fonte única de verdade, igual ao enunciado). */
  const dim = (q: Question, key: string): number => {
    const f = q.figure as { dims?: Record<string, string> } | undefined;
    const raw = f?.dims?.[key];
    if (!raw) throw new Error(`figura sem a medida ${key} em ${q.modelId}`);
    const m = raw.match(/-?\d+(?:[.,]\d+)?/);
    if (!m) throw new Error(`medida ilegível ${raw}`);
    return Number(m[0].replace(',', '.'));
  };

  /** Lê a linha de valores de uma tabela da figura. */
  const tableRow = (q: Question, row = 0): number[] => {
    const f = q.figure as { rows?: string[][] } | undefined;
    const cells = f?.rows?.[row];
    if (!cells) throw new Error(`tabela ausente em ${q.modelId}`);
    return cells.map((c) => Number(String(c).replace(/\./g, '').replace(',', '.'))).filter((n) => !Number.isNaN(n));
  };

  it('volume do cilindro: V = πr²h', () => {
    const gen = pick('pc-volume-cilindro');
    const rng = new Rng(1);
    for (let i = 0; i < 200; i++) {
      const q = gen.make(rng);
      const r = dim(q, 'r');
      const h = dim(q, 'h');
      expect(numeric(correctOf(q).value)).toBeCloseTo(r * r * h * piOf(q), -1);
    }
  });

  it('volume do cone: V = πr²h/3', () => {
    const gen = pick('pv-volume-cone');
    const rng = new Rng(2);
    for (let i = 0; i < 200; i++) {
      const q = gen.make(rng);
      const r = dim(q, 'r');
      const h = dim(q, 'h');
      expect(numeric(correctOf(q).value)).toBeCloseTo((piOf(q) * r * r * h) / 3, -1);
    }
  });

  it('geratriz do cone satisfaz g² = r² + h²', () => {
    const gen = pick('pv-geratriz');
    const rng = new Rng(3);
    for (let i = 0; i < 120; i++) {
      const q = gen.make(rng);
      const r = dim(q, 'r');
      const h = dim(q, 'h');
      expect(Math.round(numeric(correctOf(q).value))).toBe(Math.round(Math.hypot(r, h)));
    }
  });

  it('área lateral do cilindro: Al = 2πrh', () => {
    const gen = pick('pc-area-lateral-cilindro');
    const rng = new Rng(4);
    for (let i = 0; i < 150; i++) {
      const q = gen.make(rng);
      const r = dim(q, 'r');
      const h = dim(q, 'h');
      expect(numeric(correctOf(q).value)).toBeCloseTo(2 * piOf(q) * r * h, -1);
    }
  });

  it('área lateral do tronco de cone: Al = π(R + r)g', () => {
    const gen = pick('tc-area-lateral');
    const rng = new Rng(5);
    for (let i = 0; i < 150; i++) {
      const q = gen.make(rng);
      const R = dim(q, 'R');
      const r = dim(q, 'r');
      const g = dim(q, 'g');
      expect(numeric(correctOf(q).value)).toBeCloseTo(piOf(q) * (R + r) * g, -1);
    }
  });

  it('volume do tronco de cone: V = πh(R² + Rr + r²)/3', () => {
    const gen = pick('tc-volume-tronco-cone');
    const rng = new Rng(8);
    for (let i = 0; i < 150; i++) {
      const q = gen.make(rng);
      const R = dim(q, 'R');
      const r = dim(q, 'r');
      const h = dim(q, 'h');
      expect(numeric(correctOf(q).value)).toBeCloseTo((piOf(q) * h * (R * R + R * r + r * r)) / 3, -1);
    }
  });

  it('média simples confere com a tabela apresentada', () => {
    const gen = pick('tm-media-simples');
    const rng = new Rng(7);
    for (let i = 0; i < 200; i++) {
      const q = gen.make(rng);
      const list = tableRow(q);
      expect(list.length).toBeGreaterThan(2);
      const mean = list.reduce((s, v) => s + v, 0) / list.length;
      expect(numeric(correctOf(q).value)).toBeCloseTo(mean, 4);
    }
  });

  it('mediana confere com o rol da figura', () => {
    for (const id of ['tm-mediana-impar', 'tm-mediana-par']) {
      const gen = pick(id);
      const rng = new Rng(9);
      for (let i = 0; i < 150; i++) {
        const q = gen.make(rng);
        const list = tableRow(q).sort((a, b) => a - b);
        const mid = Math.floor(list.length / 2);
        const expected = list.length % 2 ? list[mid]! : (list[mid - 1]! + list[mid]!) / 2;
        expect(numeric(correctOf(q).value)).toBeCloseTo(expected, 4);
      }
    }
  });

  it('média ponderada confere com pesos e notas da tabela', () => {
    const gen = pick('tm-media-ponderada');
    const rng = new Rng(10);
    for (let i = 0; i < 150; i++) {
      const q = gen.make(rng);
      const f = q.figure as { rows: string[][] };
      const rows = f.rows.map((r) => [Number(r[1]), Number(r[2])]);
      const num_ = rows.reduce((s, [v, w]) => s + v * w, 0);
      const den = rows.reduce((s, [, w]) => s + w, 0);
      expect(numeric(correctOf(q).value)).toBeCloseTo(num_ / den, 2);
    }
  });

  it('gráficos de setor mantêm a proporção com o total', () => {
    const gen = pick('gt-setores');
    const rng = new Rng(12);
    for (let i = 0; i < 120; i++) {
      const q = gen.make(rng);
      const f = q.figure as { data: { value: number; extra?: string }[] };
      const total = f.data.reduce((s, d) => s + d.value, 0);
      const statementTotal = Number(q.statement.match(/com (\d+) /)![1]);
      expect(total).toBe(statementTotal);
      const pctSum = f.data.reduce((s, d) => s + Number((d.extra ?? '0').replace('%', '')), 0);
      expect(pctSum).toBe(100);
    }
  });
});
