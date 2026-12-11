import { valueLabel } from './core';
import type { ChartFigure, Question, SolidFigure, TableFigure } from '../types';

const GEOMETRY = new Set(['prismas-cilindros', 'piramides-cones', 'troncos']);
const BAD_TEXT = /NaN|undefined|Infinity|null,|R\$ NaN|\bnull\b/;

/**
 * Validação matemática e de coerência de uma questão gerada.
 * Retorna a lista de problemas encontrados (vazia = aprovada).
 */
export function validateQuestion(q: Question): string[] {
  const issues: string[] = [];
  const push = (msg: string) => issues.push(`${q.modelId}: ${msg}`);

  /* --- estrutura básica --- */
  if (!q.signature) push('assinatura ausente');
  if (q.options.length !== 5) push(`esperava 5 alternativas, obtive ${q.options.length}`);
  const letters = q.options.map((o) => o.letter).join('');
  if (letters !== 'ABCDE') push(`letras fora da ordem: ${letters}`);
  const correct = q.options.filter((o) => o.correct);
  if (correct.length !== 1) push(`número de alternativas corretas = ${correct.length}`);

  /* --- alternativas --- */
  const labels = q.options.map((o) => o.label.trim());
  if (new Set(labels).size !== labels.length) push(`alternativas repetidas: ${labels.join(' | ')}`);
  if (labels.some((l) => !l)) push('alternativa com rótulo vazio');
  if (labels.some((l) => BAD_TEXT.test(l))) push(`rótulo com texto inválido: ${labels.join(' | ')}`);
  if (correct[0] && valueLabel(correct[0].value) !== correct[0].label) {
    push('rótulo da alternativa correta não confere com o valor');
  }
  for (const o of q.options) {
    if (o.value.t === 'num' && !Number.isFinite(o.value.v)) push(`alternativa ${o.letter} não finita`);
    if (o.value.t === 'pi' && !Number.isFinite(o.value.k)) push(`alternativa ${o.letter} com π não finito`);
    if (o.value.t === 'frac' && (o.value.d === 0 || !Number.isFinite(o.value.n))) {
      push(`alternativa ${o.letter} com divisão por zero`);
    }
    if (o.value.t === 'frac' && o.value.n <= 0) push(`alternativa ${o.letter} com fração não positiva`);
  }
  const correctValue = correct[0]?.value;
  if (correctValue && correctValue.t === 'num') {
    if (GEOMETRY.has(q.topic) && correctValue.v <= 0) push('resposta geométrica não positiva');
    if (!GEOMETRY.has(q.topic) && !Number.isFinite(correctValue.v)) push('resposta estatística não finita');
    if (Math.abs(correctValue.v) > 1e9) push('resposta correta com magnitude absurda');
  }
  if (correctValue && GEOMETRY.has(q.topic) && correctValue.t === 'pi' && correctValue.k <= 0) {
    push('resposta geométrica em π não positiva');
  }

  /* --- enunciado --- */
  if (BAD_TEXT.test(q.statement)) push('enunciado contém texto inválido');
  const mathMarks = q.statement.replace(/R\$\s?/g, '').replace(/\\%/g, '');
  if ((mathMarks.match(/\$/g) ?? []).length % 2 !== 0) push('matemática inline sem fechamento de $');
  if (!/\?|:\s*$/.test(q.statement)) push('enunciado sem pergunta ou introdução a alternativas');
  if (q.statement.length < 45) push('enunciado curto demais');
  const usesPi = q.options.some((o) => o.value.t === 'pi' || o.value.t === 'frac');
  if (usesPi && !/função de|Adote/.test(q.statement)) push('resposta em π sem instrução no enunciado');

  /* --- figura --- */
  if (q.figure) {
    const f = q.figure;
    if (f.kind === 'solid') validateSolid(f as SolidFigure, q, push);
    if (['bar', 'column', 'line', 'pie'].includes(f.kind)) validateChart(f as ChartFigure, push);
    if (f.kind === 'table') validateTable(f as TableFigure, push);
  }

  /* --- resolução --- */
  const s = q.solution;
  if (!s.formulaTex) push('fórmula ausente');
  if (!s.substitutionTex) push('substituição ausente');
  if (!s.resultTex) push('resultado final ausente');
  if (s.steps.length < 2) push('resolução com menos de dois passos');
  if (s.concept.length < 40) push('conceito explicativo curto demais');
  if (s.tip.length < 15) push('dica curta demais');
  if (!s.pitfalls.length) push('sem erros comuns listados');
  if (BAD_TEXT.test(s.steps.map((x) => x.text).join(' '))) push('resolução contém NaN/undefined');
  const texAll = `${s.resultTex}${s.substitutionTex}${s.formulaTex}`.replace(/\\\$/g, '');
  if (texAll.includes('$')) push('cifrao nao escapado na resolucao');

  /* --- distratores explicados --- */
  const wrongs = q.options.filter((o) => !o.correct);
  if (wrongs.some((o) => !o.why)) push('distrator sem explicação de erro');

  return issues;
}

function validateSolid(f: SolidFigure, q: Question, push: (m: string) => void) {
  const entries = Object.entries(f.dims);
  if (!entries.length) push('figura de sólido sem medidas');
  for (const [, label] of entries) {
    if (!label || BAD_TEXT.test(label)) push(`medida inválida na figura: ${label}`);
  }
  const num = (key: string) => {
    const raw = f.dims[key as keyof typeof f.dims];
    if (!raw) return null;
    const m = raw.match(/-?\d+(?:[.,]\d+)?/);
    return m ? Number(m[0].replace(',', '.')) : null;
  };
  if (f.solid === 'cone') {
    const g = num('g');
    const h = num('h');
    const r = num('r');
    if (g && h && g < h) push('cone com geratriz menor que a altura');
    if (g && r && g <= r) push('cone com geratriz menor ou igual ao raio');
    if (g && h && r && Math.abs(Math.hypot(h, r) - g) > 0.51) push('cone sem relação pitagórica coerente');
  }
  if (f.solid === 'piramide') {
    const ap = num('ap');
    const h = num('h');
    if (ap && h && ap <= h) push('pirâmide com apótema menor que a altura');
    if (ap && h && Math.abs(Math.hypot(h, (num('a') ?? 0) / 2) - ap) > 0.51) {
      push('pirâmide sem relação ap² = h² + (ℓ/2)² coerente');
    }
  }
  if (f.solid === 'tronco-cone') {
    const R = num('R');
    const r = num('r');
    if (R && r && R <= r) push('tronco de cone com base menor maior que a base maior');
  }
  if (f.solid === 'tronco-piramide') {
    const A = num('A');
    const a = num('a');
    if (A && a && A <= a) push('tronco de pirâmide com bases invertidas');
  }
  for (const key of ['a', 'b', 'c', 'A', 'h', 'r', 'R', 'g', 'ap', 'd'] as const) {
    const v = num(key);
    if (v !== null && v <= 0 && !String(f.dims[key]).includes('?')) push(`medida não positiva (${key} = ${v})`);
  }
  void q;
}

function validateChart(f: ChartFigure, push: (m: string) => void) {
  if (f.data.length < 2) push('gráfico com dados insuficientes');
  if (f.data.some((d) => !Number.isFinite(d.value))) push('gráfico com valor não numérico');
  if (f.data.some((d) => !d.label)) push('gráfico com rótulo vazio');
  if (f.kind === 'pie') {
    const total = f.data.reduce((s, d) => s + d.value, 0);
    const pcts = f.data.reduce((s, d) => s + (Number(String(d.extra ?? '0').replace('%', '')) || 0), 0);
    if (total <= 0) push('gráfico de setores com total nulo');
    if (pcts > 0 && Math.abs(pcts - 100) > 1) push(`percentuais do gráfico de setores somam ${pcts}`);
  }
  if (['bar', 'column'].includes(f.kind) && f.data.some((d) => d.value <= 0)) {
    push('gráfico de barras com valor não positivo');
  }
}

function validateTable(f: TableFigure, push: (m: string) => void) {
  const cols = f.headers.length;
  if (cols < 2) push('tabela com menos de duas colunas');
  if (f.rows.some((r) => r.length !== cols)) push('tabela com linhas de tamanhos diferentes');
  if (f.rows.flat().some((c) => BAD_TEXT.test(String(c)))) push('célula de tabela com valor inválido');
}
