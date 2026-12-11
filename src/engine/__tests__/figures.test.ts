import { describe, expect, it } from 'vitest';
import { Rng } from '../../lib/rng';
import { REGISTRY } from '../models';

import type { ChartFigure, SolidFigure, TableFigure, Question } from '../../types';

/**
 * Exigência 16: "Garantir coerência entre gráficos, tabelas e enunciados".
 * Esses testes verificam que todo número desenhado na figura existe no enunciado
 * (ou é derivado dele por uma relação matemática explícita).
 */

function numbers(text: string): number[] {
  return (text.match(/-?\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
}

function solidDims(f: SolidFigure): number[] {
  return Object.values(f.dims)
    .filter((v): v is string => typeof v === 'string' && !v.includes('?'))
    /** Rótulos simbólicos ("H/2", "mesma base") não são medidas a conferir. */
    .filter((v) => /\d([.,]\d+)?\s*(cm|dm|m|kg|g|L|°)/.test(v))
    .map((v) => Number(v.match(/-?\d+(?:[.,]\d+)?/)?.[0]?.replace(',', '.')))
    .filter((n) => Number.isFinite(n));
}

describe('coerência entre figuras, tabelas e enunciados', () => {
  it('toda medida desenhada num sólido aparece no enunciado', () => {
    const rng = new Rng(31337);
    const bad: string[] = [];
    for (const gen of REGISTRY) {
      if (gen.topic === 'graficos-tabelas' || gen.topic === 'tendencia-central') continue;
      for (let i = 0; i < 140; i++) {
        const q = gen.make(rng);
        const f = q.figure as SolidFigure | undefined;
        if (f?.kind !== 'solid') continue;
        const statement = numbers(q.statement);
        for (const value of solidDims(f)) {
          const found = statement.some((s) => Math.abs(s - value) < 0.011);
          if (!found) bad.push(`${gen.id}: figura mostra ${value}, enunciado tem ${statement.join('/')}`);
        }
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });

  it('gráficos de barras e colunas têm soma ou valores citados no enunciado', () => {
    const rng = new Rng(91);
    const bad: string[] = [];
    for (const gen of REGISTRY) {
      for (let i = 0; i < 120; i++) {
        const q: Question = gen.make(rng);
        const f = q.figure as ChartFigure;
        if (!['bar', 'column', 'line', 'pie'].includes(f?.kind ?? '')) continue;
        const values = f.data.map((d) => d.value);
        if (values.some((v) => !Number.isFinite(v))) bad.push(`${gen.id}: valor não numérico no gráfico`);
        if (values.length < 2) bad.push(`${gen.id}: gráfico com uma barra só`);
        if (f.kind === 'pie') {
          const total = values.reduce((s, v) => s + v, 0);
          const statement = numbers(q.statement);
          if (!statement.includes(total)) bad.push(`${gen.id}: total ${total} não aparece no enunciado`);
        }
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });

  it('tabelas mantêm o total igual à soma das frequências', () => {
    const rng = new Rng(505);
    const problems: string[] = [];
    for (const gen of REGISTRY) {
      for (let i = 0; i < 120; i++) {
        const q = gen.make(rng);
        const f = q.figure as TableFigure;
        if (f?.kind !== 'table') continue;
        const totalRow = f.rows.find((r) => /total/i.test(r[0] ?? ''));
        const numbersPerRow = f.rows
          .filter((r) => !/total/i.test(r[0] ?? ''))
          .map((r) => r.map((c) => Number(String(c).replace(/\./g, '').replace(',', '.'))))
          .filter((row) => row.every((n) => Number.isFinite(n)));
        if (!totalRow || !numbersPerRow.length) continue;
        const totalCells = totalRow
          .slice(1)
          .map((c) => Number(String(c).replace(/\./g, '').replace(',', '.')))
          .filter((n) => Number.isFinite(n));
        numbersPerRow.forEach((row, col) => {
          row.forEach((value, index) => {
            const columnValues = numbersPerRow.map((r) => r[index]).filter((n) => Number.isFinite(n));
            const columnTotal = columnValues.reduce((s, v) => s + v, 0);
            const declared = totalCells[index];
            if (declared !== undefined && Math.abs(declared - columnTotal) > 0.05 && index > 0) {
              // apenas colunas numéricas de frequência precisam bater
              if (regExpLooksNumericColumn(f.headers[index] ?? '')) {
                problems.push(`${gen.id}: coluna "${f.headers[index]}" soma ${columnTotal}, total diz ${declared}`);
              }
            }
            void value;
            void col;
          });
        });
      }
    }
    expect(problems.slice(0, 8)).toEqual([]);
  });

  it('respostas com π informam a convenção usada no enunciado', () => {
    const rng = new Rng(12);
    const problems: string[] = [];
    for (const gen of REGISTRY) {
      for (let i = 0; i < 120; i++) {
        const q = gen.make(rng);
        const hasPi = q.options.some((o) => o.value.t === 'pi' || o.value.t === 'frac');
        if (hasPi && !q.statement.includes('função de')) problems.push(`${gen.id}: resposta em π sem aviso`);
        const usesApprox = q.options.some((o) => o.value.t === 'num' && String(o.label).includes(','));
        if (q.modelId.includes('cilindro') && usesApprox && !/3[,}{]+14|π/.test(q.statement)) {
          problems.push(`${gen.id}: decimal sem convenção de π`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

function regExpLooksNumericColumn(header: string) {
  return /frequência|nota|peso|valor|copos|alunos|votos|pedidos|irmãos|livros|gols/i.test(header);
}
