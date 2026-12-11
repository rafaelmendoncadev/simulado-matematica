import { describe, expect, it } from 'vitest';
import { Rng } from '../../lib/rng';
import { REGISTRY } from '../models';
import type { Question, TableFigure } from '../../types';

/**
 * Auditoria de autoconsistência: sempre que a figura traz uma linha com
 * "média" ou "total" declarado, o valor precisa bater com os números da linha.
 * Pega exatamente a classe de bug em que a fórmula interna usa soma e a tabela
 * rotula como média.
 */
function rowsOf(q: Question): string[][] {
  const f = q.figure as TableFigure | undefined;
  return f?.kind === 'table' ? f.rows : [];
}

function toNumber(cell: string): number | null {
  const clean = String(cell).replace(/\./g, '').replace(',', '.');
  if (!/^-?\d+(?:\.\d+)?$/.test(clean)) return null;
  return Number(clean);
}

describe('autoconsistência de linhas com média e total', () => {
  it('nenhuma tabela declara média ou total diferente do calculado', () => {
    const rng = new Rng(777);
    const problems: string[] = [];
    for (const gen of REGISTRY) {
      for (let i = 0; i < 90; i++) {
        const q = gen.make(rng);
        const f = q.figure as TableFigure | undefined;
        if (f?.kind !== 'table') continue;
        const summaryCol = f.headers.findIndex((h) => /média|total/i.test(h));
        if (summaryCol < 1 || summaryCol !== f.headers.length - 1) continue;
        for (const row of f.rows) {
          const values = row.slice(1, summaryCol).map(toNumber);
          const declared = toNumber(row[summaryCol] ?? '');
          if (values.length < 2 || declared === null || values.some((v) => v === null)) continue;
          const nums = values as number[];
          const sum = nums.reduce((s, v) => s + v, 0);
          const avg = sum / nums.length;
          const ok = Math.abs(declared - sum) < 0.05 || Math.abs(declared - avg) < 0.05;
          if (!ok) {
            problems.push(`${gen.id}: linha ${row.join('/')} → soma ${sum}, média ${avg.toFixed(2)}, declarado ${declared}`);
          }
        }
      }
    }
    expect(problems.slice(0, 10)).toEqual([]);
  });

  it('a alternativa correta de tm-duas-medias bate com as médias da tabela', () => {
    const gen = REGISTRY.find((g) => g.id === 'tm-duas-medias')!;
    const rng = new Rng(21);
    for (let i = 0; i < 200; i++) {
      const q = gen.make(rng);
      const rows = rowsOf(q).filter((r) => !/média/i.test(r[0] ?? ''));
      expect(rows).toHaveLength(2);
      const means = rows.map((r) => {
        const values = r.slice(1, -1).map((c) => Number(String(c).replace(',', '.')));
        const declared = Number(String(r[r.length - 1]).replace(',', '.'));
        expect(values.reduce((s, v) => s + v, 0) / values.length).toBeCloseTo(declared, 2);
        return declared;
      });
      const better = means[0]! > means[1]! ? rows[0]![0]! : rows[1]![0]!;
      const label = q.options.find((o) => o.correct)!.label;
      expect(label.startsWith(better)).toBe(true);
      expect(label).toContain(String(Math.abs(means[0]! - means[1]!)));
    }
  });
});
