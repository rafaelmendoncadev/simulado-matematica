import { Rng } from '../../lib/rng';
import { fmt, round } from '../../lib/utils';
import { finalize, num, textV, type Draft } from '../core';
import { CITIES, SCHOOLS, solution, type Gen } from './common';
import type { ChartDatum, Figure } from '../../types';

const TOPIC = 'graficos-tabelas' as const;

const SPORTS = ['Futebol', 'Vôlei', 'Basquete', 'Handebol', 'Natação', 'Atletismo'];
const SUBJECTS = ['Matemática', 'Português', 'Ciências', 'História', 'Geografia'];
const FLAVORS = ['Chocolate', 'Morango', 'Coco', 'Limão', 'Uva'];
const APPS = ['Vídeos', 'Mensagens', 'Jogos', 'Estudos', 'Rede social'];
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'];

const CONTEXTS = [
  { what: 'o esporte preferido', unit: 'alunos', item: 'esporte', pool: SPORTS, where: 'de uma turma do 2º ano' },
  { what: 'a disciplina favorita', unit: 'votos', item: 'disciplina', pool: SUBJECTS, where: 'de uma eleição escolar' },
  { what: 'o sabor de sorvete mais pedido', unit: 'copos', item: 'sabor', pool: FLAVORS, where: 'da cantina de uma escola' },
  { what: 'o uso do tempo no celular', unit: 'minutos', item: 'aplicativo', pool: APPS, where: 'de um estudante em uma semana' },
];

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Série com valores distintos (garante máximo e mínimo únicos). */
function series(rng: Rng, labels: string[], min: number, max: number): ChartDatum[] {
  const used = new Set<number>();
  return labels.map((label) => {
    let v = rng.int(min, max);
    let guard = 0;
    while (used.has(v) && guard < 60) {
      v = rng.int(min, max);
      guard++;
    }
    used.add(v);
    return { label, value: v };
  });
}

function chartKind(rng: Rng): 'bar' | 'column' {
  return rng.chance(0.5) ? 'bar' : 'column';
}

/* =========================================================================
   1. Barras: comparação de valores
   ========================================================================= */
const comparar: Gen = {
  id: 'gt-comparar-barras',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const labels = rng.sample(ctx.pool, 4);
    const data = series(rng, labels, ctx.unit === 'minutos' ? 25 : 8, ctx.unit === 'minutos' ? 95 : 46);
    const sorted = [...data].sort((a, b) => b.value - a.value);
    const [top, second, , low] = sorted;
    const asked = rng.int(0, 1);
    const question =
      asked === 0
        ? `Quantos ${ctx.unit} a mais obteve a preferência mais escolhida do que a menos escolhida?`
        : `Qual é a diferença entre as duas preferências mais votadas?`;
    const answer = asked === 0 ? top.value - low.value : top.value - second.value;
    const figure: Figure = {
      kind: chartKind(rng),
      title: `${cap(ctx.what)} ${ctx.where}`,
      data,
      unit: ctx.unit,
      xTitle: cap(ctx.item),
      yTitle: ctx.unit,
    };
    const draft: Draft = {
      modelId: 'gt-comparar-barras',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `O gráfico abaixo mostra ${ctx.what} ${ctx.where}. ${question}`,
      figure,
      answer: num(answer, ctx.unit, 0),
      distractors: [
        { value: num(top.value + low.value, ctx.unit, 0), why: 'Somou os dois valores em vez de calcular a diferença.' },
        { value: num(top.value, ctx.unit, 0), why: 'Copiou o maior valor do gráfico sem fazer a subtração.' },
        { value: num(Math.abs(second.value - low.value), ctx.unit, 0), why: 'Escolheu as barras erradas para comparar.' },
        { value: num(answer + second.value, ctx.unit, 0), why: 'Somou uma barra extra ao resultado.' },
      ],
      solution: solution({
        formulaName: 'Leitura e comparação de gráficos de barras',
        formulaTex: '\\text{diferença} = V_{maior} - V_{menor}',
        concept:
          'Cada barra representa uma quantidade. Comparar duas categorias é subtrair os valores lidos no eixo ou no rótulo da barra.',
        substitutionTex: `${top.value} - ${asked === 0 ? low.value : second.value}`,
        steps: [
          `Maior valor: ${top.label}, com ${top.value} ${ctx.unit}.`,
          asked === 0
            ? `Menor valor: ${low.label}, com ${low.value} ${ctx.unit}.`
            : `Segundo maior valor: ${second.label}, com ${second.value} ${ctx.unit}.`,
          `Diferença: ${answer} ${ctx.unit}.`,
        ],
        resultTex: `${answer}\\ \\text{${ctx.unit}}`,
        pitfalls: ['Somar em vez de subtrair.', 'Ler a altura da barra no eixo errado.'],
        tip: 'Circule os dois valores usados antes de calcular: isso reduz muito os erros de leitura.',
      }),
      sig: `cmp-${ctx.what}|${data.map((d) => d.value).join(',')}|${asked}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   2. Total e porcentagem em gráfico de barras
   ========================================================================= */
const total: Gen = {
  id: 'gt-total-barras',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const labels = rng.sample(ctx.pool, 4);
    const data = series(rng, labels, 6, 40);
    const sum = data.reduce((s, d) => s + d.value, 0);
    const item = rng.pick(data);
    const pct = round((item.value / sum) * 100, 1);
    const draft: Draft = {
      modelId: 'gt-total-barras',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `O gráfico representa ${ctx.what} ${ctx.where}. Que porcentagem do total de ${ctx.unit} corresponde a “${item.label}”?`,
      figure: { kind: chartKind(rng), title: `${cap(ctx.what)} ${ctx.where}`, data, unit: ctx.unit, yTitle: ctx.unit },
      answer: num(pct, '%', 1),
      distractors: [
        { value: num(round((item.value / (sum - item.value)) * 100, 1), '%', 1), why: 'Dividiu pelo total das outras categorias, e não pelo total geral.' },
        { value: num(round(sum / data.length, 1), '%', 1), why: 'Apresentou a média das barras, e não a porcentagem pedida.' },
        { value: num(item.value, '%', 1), why: 'Confundiu frequência absoluta com frequência relativa.' },
        { value: num(round((item.value / sum) * 10, 1), '%', 1), why: 'Esqueceu de multiplicar por 100 ao transformar a fração em porcentagem.' },
      ],
      solution: solution({
        formulaName: 'Frequência relativa em porcentagem',
        formulaTex: 'p = \\frac{f}{N} \\cdot 100',
        concept:
          'A frequência relativa compara a parte com o todo. Primeiro se soma tudo, depois se divide o valor da categoria pelo total e multiplica por 100.',
        substitutionTex: `p = \\frac{${item.value}}{${sum}} \\cdot 100`,
        steps: [
          `Total: ${data.map((d) => d.value).join(' + ')} = ${sum} ${ctx.unit}.`,
          `Fração: ${item.value} ÷ ${sum} = ${fmt(item.value / sum, 3)}.`,
          `Porcentagem: ${fmt(item.value / sum, 3)} × 100 = ${fmt(pct, 1)}%.`,
        ],
        resultTex: `${fmt(pct, 1)}\\%`,
        pitfalls: ['Esquecer de somar todas as barras.', 'Não multiplicar por 100.'],
        tip: 'Confira se o resultado faz sentido: a maior barra deve ter o maior percentual.',
      }),
      sig: `tot-${ctx.what}|${data.map((d) => d.value).join(',')}|${item.label}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   3. Gráfico de setores
   ========================================================================= */
function pieParts(rng: Rng, n: number): number[] {
  const parts = Array.from({ length: n }, () => Math.floor(100 / n));
  parts[0] += 100 - parts.reduce((s, v) => s + v, 0);
  for (let k = 0; k < 8; k++) {
    const i = rng.int(0, n - 1);
    const j = rng.int(0, n - 1);
    if (i === j || parts[i] <= 10 || parts[j] >= 45) continue;
    parts[i] -= 5;
    parts[j] += 5;
  }
  return parts;
}

const setores: Gen = {
  id: 'gt-setores',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const labels = rng.sample(ctx.pool, 4);
    const totalValue = rng.pick([40, 60, 80, 100, 120, 200, 240]);
    const parts = pieParts(rng, labels.length);
    const data: ChartDatum[] = labels.map((label, i) => ({
      label,
      value: Math.round((parts[i] / 100) * totalValue),
      extra: `${parts[i]}%`,
    }));
    const idx = rng.int(0, data.length - 1);
    const item = data[idx];
    const angle = Math.round((item.value / totalValue) * 360);
    const wantAngle = rng.chance(0.45);
    const draft: Draft = {
      modelId: 'gt-setores',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: wantAngle
        ? `O gráfico de setores mostra ${ctx.what} ${ctx.where}, com ${totalValue} ${ctx.unit} no total. Qual é a medida do ângulo central do setor correspondente a “${item.label}”?`
        : `O gráfico de setores mostra ${ctx.what} ${ctx.where}, com ${totalValue} ${ctx.unit} no total. Quantos ${ctx.unit} correspondem ao setor de “${item.label}”?`,
      figure: { kind: 'pie', title: `${cap(ctx.what)} ${ctx.where}`, data, unit: ctx.unit, highlight: idx },
      answer: wantAngle ? num(angle, '°', 0) : num(item.value, ctx.unit, 0),
      distractors: wantAngle
        ? [
            { value: num(Math.round((item.value / totalValue) * 180), '°', 0), why: 'Usou 180° no lugar de 360°.' },
            { value: num(Math.round(item.value * 3.6), '°', 0), why: 'Multiplicou a frequência por 3,6 sem dividir pelo total.' },
            { value: num(Math.round((1 - item.value / totalValue) * 360), '°', 0), why: 'Calculou o ângulo do resto do gráfico.' },
            { value: num(Math.round((item.value / totalValue) * 360) + 5, '°', 0), why: 'Erredou a conversão arredondando para cima demais.' },
          ]
        : [
            { value: num(Math.round((item.value / totalValue) * 360), ctx.unit, 0), why: 'Calculou o ângulo do setor, e não a quantidade.' },
            { value: num(totalValue - item.value, ctx.unit, 0), why: 'Apresentou o que falta para completar o total.' },
            { value: num(totalValue, ctx.unit, 0), why: 'Copiou o total do enunciado.' },
            { value: num(Math.round(item.value / 2), ctx.unit, 0), why: 'Dividiu o valor por 2 sem motivo.' },
          ],
      solution: solution({
        formulaName: 'Gráfico de setores: proporção e ângulo',
        formulaTex: 'f = \\frac{p}{100} \\cdot N, \\quad \\theta = \\frac{f}{N} \\cdot 360^\\circ',
        concept:
          'O círculo inteiro representa 100% e 360°. Cada setor é uma fatia proporcional à sua frequência, basta multiplicar a fração pelo total ou por 360°.',
        substitutionTex: wantAngle ? `\\theta = \\frac{${item.value}}{${totalValue}} \\cdot 360^\\circ` : `f = \\frac{${parts[idx]}}{100} \\cdot ${totalValue}`,
        steps: wantAngle
          ? [
              `Fração: ${item.value} ÷ ${totalValue} = ${fmt(item.value / totalValue, 3)}.`,
              `Ângulo: ${fmt(item.value / totalValue, 3)} × 360° = ${angle}°.`,
              `O setor de ${item.label} está destacado em ${item.extra} do total.`,
            ]
          : [
              `Porcentagem do setor: ${item.extra}.`,
              `Convertendo: ${parts[idx]} ÷ 100 × ${totalValue} = ${item.value} ${ctx.unit}.`,
              `Conferindo: ${item.value} ÷ ${totalValue} = ${fmt((item.value / totalValue) * 100, 1)}%.`,
            ],
        resultTex: wantAngle ? `${angle}^\\circ` : `${item.value}\\ \\text{${ctx.unit}}`,
        pitfalls: ['Usar 180° no lugar de 360°.', 'Confundir porcentagem com frequência absoluta.'],
        tip: 'Setores são regra de três com o total valendo 100% (ou 360°).',
      }),
      sig: `set-${ctx.what}|${totalValue}|${parts.join(',')}|${idx}|${wantAngle}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   4. Gráfico de linhas: variação e crescimento
   ========================================================================= */
const linhas: Gen = {
  id: 'gt-linhas-variacao',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const labels = rng.sample(MONTHS, 5).sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b));
    const base = rng.int(20, 60);
    const data: ChartDatum[] = labels.map((label, i) => ({ label, value: Math.max(5, base + rng.int(-14, 20) + i * rng.int(0, 5)) }));
    let growthIdx = 1;
    let best = Number.NEGATIVE_INFINITY;
    for (let i = 1; i < data.length; i++) {
      const d = data[i].value - data[i - 1].value;
      if (d > best) {
        best = d;
        growthIdx = i;
      }
    }
    const what = rng.pick([
      { o: 'a temperatura média mensal registrada em ' + rng.pick(CITIES), unit: '°C' },
      { o: 'o número de livros emprestados pela biblioteca', unit: 'livros' },
      { o: 'a chuva acumulada por mês em ' + rng.pick(CITIES), unit: 'mm' },
      { o: 'os quilômetros percorridos por um ciclista', unit: 'km' },
    ]);
    const a = rng.int(0, data.length - 2);
    const bIdx = data.length - 1;
    const diff = data[bIdx].value - data[a].value;
    const askGrowth = rng.chance(0.4);
    const draft: Draft = {
      modelId: 'gt-linhas-variacao',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `O gráfico de linhas mostra ${what.o} ao longo de ${labels.length} meses. ${
        askGrowth ? 'Em qual mês houve o maior crescimento em relação ao mês anterior?' : `Qual foi a variação entre ${data[a].label} e ${data[bIdx].label}?`
      }`,
      figure: { kind: 'line', title: cap(what.o), data, unit: what.unit, xTitle: 'Mês', yTitle: what.unit },
      answer: askGrowth ? textV(labels[growthIdx]!) : num(diff, what.unit, 0),
      distractors: askGrowth
        ? [
            { value: textV([...data].sort((x, y) => y.value - x.value)[0].label), why: 'Confundiu o maior valor absoluto com o maior crescimento.' },
            ...labels
              .filter((l) => l !== labels[growthIdx])
              .slice(0, 2)
              .map((l) => ({ value: textV(l), why: 'Comparou meses errados na leitura da linha.' })),
            { value: textV(labels[data.length - 1]!), why: 'Escolheu o último mês por padrão, sem calcular as diferenças.' },
          ]
        : [
            { value: num(data[bIdx].value, what.unit, 0), why: 'Copiou o valor final em vez da variação.' },
            { value: num(Math.abs(diff) + data[a].value, what.unit, 0), why: 'Somou o valor inicial à variação.' },
            { value: num(round(diff / (bIdx - a), 1), what.unit, 1), why: 'Calculou a variação média por mês, e não a variação total.' },
            { value: num(-diff, what.unit, 0), why: 'Inverteu a ordem da subtração.' },
          ],
      solution: solution({
        formulaName: 'Variação em gráfico de linhas',
        formulaTex: '\\Delta = V_{final} - V_{inicial}',
        concept:
          'A variação é a diferença entre dois pontos da linha. Crescimento é positivo e queda é negativa. Para achar o maior crescimento, calcula-se a diferença de cada par de meses seguidos.',
        substitutionTex: askGrowth ? `\\Delta_i = V_i - V_{i-1}` : `\\Delta = ${data[bIdx].value} - ${data[a].value}`,
        steps: [
          `Valores lidos no gráfico: ${data.map((d) => `${d.label}: ${d.value}`).join('; ')}.`,
          ...(askGrowth
            ? data.slice(1).map((d, i) => `De ${data[i].label} para ${d.label}: ${d.value - data[i].value} ${what.unit}.`)
            : [`Variação: ${data[bIdx].value} − ${data[a].value} = ${diff} ${what.unit}.`]),
        ],
        resultTex: askGrowth ? `\\text{${labels[growthIdx]}}` : `\\Delta = ${diff}\\ \\text{${what.unit}}`,
        pitfalls: ['Confundir o maior valor com o maior crescimento.', 'Esquecer o sinal da variação.'],
        tip: 'Em gráfico de linhas, crescimento é o quanto a linha sobe, não o ponto mais alto.',
      }),
      sig: `lin-${what.o}|${data.map((d) => d.value).join(',')}|${a}|${askGrowth}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   5. Tabela de frequência com valor apagado
   ========================================================================= */
const tabelaFrequencia: Gen = {
  id: 'gt-tabela-frequencia',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const labels = rng.sample(ctx.pool, 4);
    const missingIdx = rng.int(0, 3);
    const values: number[] = [];
    for (let i = 0; i < 3; i++) values.push(rng.int(8, 48));
    const missing = rng.int(15, 70);
    const totalValue = values.reduce((s, v) => s + v, 0) + missing;
    const rows: string[][] = [];
    let vi = 0;
    for (let i = 0; i < labels.length; i++) {
      rows.push([labels[i], i === missingIdx ? '?' : String(values[vi++])]);
    }
    rows.push(['Total', String(totalValue)]);
    const known = values.reduce((s, v) => s + v, 0);
    const draft: Draft = {
      modelId: 'gt-tabela-frequencia',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `A tabela de frequência absoluta mostra ${ctx.what} ${ctx.where}, mas uma célula foi apagada. Qual é a frequência absoluta da categoria indicada por “?”?`,
      figure: {
        kind: 'table',
        title: `${cap(ctx.what)} ${ctx.where}`,
        headers: [cap(ctx.item), 'Frequência absoluta'],
        rows,
        highlightRow: missingIdx,
        note: 'A soma das frequências das categorias é igual ao total.',
      },
      answer: num(missing, ctx.unit, 0),
      distractors: [
        { value: num(Math.round(totalValue / labels.length), ctx.unit, 0), why: 'Dividiu o total pelo número de categorias, supondo valores iguais.' },
        { value: num(known, ctx.unit, 0), why: 'Apresentou a soma das frequências conhecidas.' },
        { value: num(Math.abs(totalValue - known) + 7, ctx.unit, 0), why: 'Errou a subtração das frequências conhecidas.' },
        { value: num(Math.round((missing / totalValue) * 100), ctx.unit, 0), why: 'Confundiu frequência absoluta com porcentagem.' },
      ],
      solution: solution({
        formulaName: 'Soma das frequências absolutas',
        formulaTex: '\\sum f_i = N \\Rightarrow f_{?} = N - \\sum f_{\\text{conhecidas}}',
        concept: 'A soma de todas as frequências absolutas é igual ao total de dados. Isso permite descobrir a frequência apagada.',
        substitutionTex: `f_{?} = ${totalValue} - ${known}`,
        steps: [
          `Soma das frequências visíveis: ${values.join(' + ')} = ${known}.`,
          `Faltante: ${totalValue} − ${known} = ${missing}.`,
          `Conferindo: ${known} + ${missing} = ${totalValue}. ✔`,
        ],
        resultTex: `f = ${missing}`,
        pitfalls: ['Somar a linha do Total junto com as categorias.', 'Não perceber que a tabela traz o total.'],
        tip: 'A linha Total é sempre a soma das demais: use isso para achar valores apagados.',
      }),
      sig: `tab-${ctx.what}|${totalValue}|${values.join(',')}|${missingIdx}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   6. Frequência relativa em tabela
   ========================================================================= */
const relativa: Gen = {
  id: 'gt-frequencia-relativa',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const school = rng.pick(SCHOOLS);
    const labels = rng.sample(SUBJECTS, 4);
    const values = rng.sample([8, 10, 12, 15, 20, 25, 30, 35], 4);
    const totalValue = values.reduce((s, v) => s + v, 0);
    const idx = rng.int(0, 3);
    const pct = round((values[idx]! / totalValue) * 100, 1);
    const rows = labels.map((label, i) => [label, String(values[i]), `${fmt(round(((values[i] as number) / totalValue) * 100, 1), 1)}%`]);
    rows.push(['Total', String(totalValue), '100%']);
    const draft: Draft = {
      modelId: 'gt-frequencia-relativa',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Na pesquisa sobre a disciplina favorita na ${school}, a tabela mostra a frequência absoluta de cada opção. Qual é a frequência relativa, em porcentagem, da disciplina “${labels[idx]}”?`,
      figure: {
        kind: 'table',
        title: 'Disciplina favorita',
        headers: ['Disciplina', 'Frequência absoluta', 'Frequência relativa'],
        rows,
        highlightRow: idx,
        note: `Total de estudantes: ${totalValue}`,
      },
      answer: num(pct, '%', 1),
      distractors: [
        { value: num(round(pct * 10, 1), '%', 1), why: 'Multiplicou por 1000 em vez de 100 ao converter a fração.' },
        { value: num(totalValue - values[idx]!, '%', 1), why: 'Subtraiu a frequência do total de estudantes.' },
        { value: num(round((values[idx]! / (totalValue - values[idx]!)) * 100, 1), '%', 1), why: 'Dividiu pela soma das outras disciplinas.' },
        { value: num(values[idx]!, '%', 1), why: 'Confundiu frequência absoluta com frequência relativa.' },
      ],
      solution: solution({
        formulaName: 'Frequência relativa',
        formulaTex: 'fr = \\frac{f}{N} \\cdot 100\\%',
        concept: 'A frequência relativa compara a parte com o todo e é escrita em porcentagem ou em forma decimal.',
        substitutionTex: `fr = \\frac{${values[idx]}}{${totalValue}} \\cdot 100\\%`,
        steps: [
          `Total de respostas: ${values.join(' + ')} = ${totalValue}.`,
          `Fração: ${values[idx]} ÷ ${totalValue} = ${fmt(values[idx]! / totalValue, 3)}.`,
          `Porcentagem: ${fmt(values[idx]! / totalValue, 3)} × 100 = ${fmt(pct, 1)}%.`,
        ],
        resultTex: `${fmt(pct, 1)}\\%`,
        pitfalls: ['Esquecer de somar o total.', 'Não multiplicar por 100.'],
        tip: 'A soma das frequências relativas de todas as linhas deve dar 100%.',
      }),
      sig: `rel-${school}|${values.join(',')}|${idx}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   7. Tabela de dupla entrada
   ========================================================================= */
const duplaEntrada: Gen = {
  id: 'gt-dupla-entrada',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const cols = rng.sample(SPORTS, 3);
    const grid = [
      cols.map(() => rng.int(4, 18)),
      cols.map(() => rng.int(4, 18)),
    ];
    const rowTotals = grid.map((r) => r.reduce((s, v) => s + v, 0));
    const colTotals = cols.map((_, i) => grid[0][i]! + grid[1][i]!);
    const grand = rowTotals[0]! + rowTotals[1]!;
    const target = rng.int(0, 1);
    const targetCol = rng.int(0, 2);
    const shown = grid.map((r) => r.map((v) => String(v)));
    shown[target][targetCol] = '?';
    const answer = grid[target][targetCol]!;
    const others = grid[target].filter((_, i) => i !== targetCol);
    const groupLabel = target === 0 ? 'meninas' : 'meninos';
    const draft: Draft = {
      modelId: 'gt-dupla-entrada',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `A tabela de dupla entrada mostra o esporte preferido por meninas e meninos de uma turma, com os totais de cada linha e coluna. Qual deveria ser o número de ${groupLabel} que preferem ${cols[targetCol]}, na célula marcada com “?”?`,
      figure: {
        kind: 'table',
        title: 'Esporte preferido por grupo',
        headers: ['Grupo', ...cols, 'Total'],
        rows: [...grid.map((r, i) => [i === 0 ? 'Meninas' : 'Meninos', ...r.map((v, j) => (i === target && j === targetCol ? '?' : String(v))), String(rowTotals[i])]), ['Total', ...colTotals.map(String), String(grand)]],
        highlightRow: target,
        note: 'Cada linha soma as células e resulta no total da própria linha.',
      },
      answer: num(answer, 'alunos', 0),
      distractors: [
        { value: num(colTotals[targetCol]!, 'alunos', 0), why: 'Copiou o total da coluna.' },
        { value: num(rowTotals[target]!, 'alunos', 0), why: 'Copiou o total da linha.' },
        { value: num(grid[1 - target][targetCol]!, 'alunos', 0), why: 'Leu a linha errada da tabela.' },
        { value: num(others.reduce((s, v) => s + v, 0), 'alunos', 0), why: 'Somou as outras células da linha em vez de subtraí-las do total.' },
      ],
      solution: solution({
        formulaName: 'Consistência em tabela de dupla entrada',
        formulaTex: 'x = \\text{total da linha} - \\sum \\text{demais células}',
        concept: 'A linha inteira soma o total indicado na última coluna. Conhecendo o total e as outras células, basta subtrair.',
        substitutionTex: `x = ${rowTotals[target]} - ${others.join(' + ')}`,
        steps: [
          `Total da linha ${target === 0 ? 'Meninas' : 'Meninos'}: ${rowTotals[target]} alunos.`,
          `Outras células da linha: ${others.join(' e ')}.`,
          `Célula pedida: ${rowTotals[target]} − ${others.reduce((s, v) => s + v, 0)} = ${answer}.`,
        ],
        resultTex: `${answer}\\ \\text{alunos}`,
        pitfalls: ['Usar a linha do total geral.', 'Somar em vez de subtrair.'],
        tip: 'Valide nas duas direções: linha e coluna precisam bater com os totais.',
      }),
      sig: `dupla-${cols.join(',')}|${grid.flat().join(',')}|${target}|${targetCol}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   8. Quais afirmativas são verdadeiras
   ========================================================================= */
const afirmativas: Gen = {
  id: 'gt-afirmativas',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const labels = rng.sample(ctx.pool, 4);
    const data = series(rng, labels, 10, 50);
    const sum = data.reduce((s, d) => s + d.value, 0);
    const sorted = [...data].sort((a, b) => b.value - a.value);
    const first = sorted[0]!;
    const second = sorted[1]!;
    const low = sorted[sorted.length - 1]!;
    const mean = round(sum / data.length, 1);
    const diff = first.value - low.value;
    const trueOptions = [
      `A categoria mais votada é ${first.label}, com ${first.value} ${ctx.unit}`,
      `A soma de todas as barras é ${sum} ${ctx.unit}`,
      `A média das frequências é ${fmt(mean, 1)} ${ctx.unit}`,
      `A diferença entre a maior e a menor barra é ${diff} ${ctx.unit}`,
    ];
    const falseOptions = [
      `A categoria mais votada é ${second.label}, com ${second.value} ${ctx.unit}`,
      `A soma de todas as barras é ${sum + 30} ${ctx.unit}`,
      `A média das frequências é ${fmt(mean + 6, 1)} ${ctx.unit}`,
      `A menor frequência é ${low.value + 4} ${ctx.unit}`,
      `A diferença entre a maior e a menor barra é ${diff + 9} ${ctx.unit}`,
    ];
    const correct = rng.pick(trueOptions);
    const wrongs = rng.sample(falseOptions, 4);
    const draft: Draft = {
      modelId: 'gt-afirmativas',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `O gráfico mostra ${ctx.what} ${ctx.where}. Após analisar os dados apresentados, qual afirmativa é verdadeira?`,
      figure: { kind: chartKind(rng), title: `${cap(ctx.what)} ${ctx.where}`, data, unit: ctx.unit, yTitle: ctx.unit },
      answer: textV(correct),
      distractors: wrongs.map((w, i) => ({
        value: textV(w),
        why: [
          'A barra mais alta do gráfico indica outra categoria.',
          `Somando as barras do gráfico o resultado é ${sum} ${ctx.unit}, e não o valor da afirmativa.`,
          `A média correta é ${fmt(mean, 1)} ${ctx.unit}.`,
          `A menor frequência lida no gráfico é ${low.value} ${ctx.unit}.`,
          `A diferença correta entre maior e menor barra é ${diff} ${ctx.unit}.`,
        ][i] ?? 'Refaça a conta com os valores lidos no gráfico: a afirmativa não se confirma.',
      })),
      solution: solution({
        formulaName: 'Interpretação de dados de um gráfico',
        formulaTex: '\\bar{x} = \\frac{\\sum f_i}{n}',
        concept:
          'Afirmativas sobre gráficos só podem ser julgadas com contas: soma, média, máximo, mínimo e diferença. Teste cada frase separadamente.',
        substitutionTex: `\\text{total} = ${sum}, \\quad \\bar{x} = \\frac{${sum}}{4} = ${fmt(mean, 1)}`,
        steps: [
          `Valores: ${data.map((d) => `${d.label} = ${d.value}`).join('; ')}.`,
          `Total = ${sum} ${ctx.unit} e média = ${fmt(mean, 1)} ${ctx.unit}.`,
          `Ordem decrescente: ${sorted.map((d) => d.label).join(' > ')}.`,
          `Por isso a afirmativa verdadeira é: ${correct}.`,
        ],
        resultTex: `\\bar{x} = ${fmt(mean, 1)}\\ \\text{${ctx.unit}}`,
        pitfalls: ['Julgar “no olho”, sem calcular.', 'Confundir média com a maior barra.'],
        tip: 'Reescreva os dados em uma lista antes de responder: fica fácil testar cada afirmativa.',
      }),
      sig: `afirm-${ctx.what}|${data.map((d) => d.value).join(',')}|${correct}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   9. Projeção a partir de tendência
   ========================================================================= */
const projecao: Gen = {
  id: 'gt-projecao',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const step = rng.int(4, 16);
    const base = rng.int(20, 80);
    const labels = ['1ª sem.', '2ª sem.', '3ª sem.', '4ª sem.'];
    const data = labels.map((label, i) => ({ label, value: base + step * i }));
    const what = rng.pick([
      { o: 'o número de clientes de uma loja de bairro', unit: 'clientes' },
      { o: 'as economias semanais de um estudante', unit: 'reais' },
      { o: 'os quilômetros do odômetro de um carro', unit: 'km' },
    ]);
    const next = base + step * 4;
    const draft: Draft = {
      modelId: 'gt-projecao',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `O gráfico de linhas mostra ${what.o} ao longo de quatro semanas seguidas, mantendo o mesmo ritmo de crescimento. Se essa tendência continuar, qual será o valor registrado na quinta semana?`,
      figure: { kind: 'line', title: cap(what.o), data, unit: what.unit, xTitle: 'Semana', yTitle: what.unit },
      answer: num(next, what.unit, 0),
      distractors: [
        { value: num(next + step, what.unit, 0), why: 'Somou dois períodos de crescimento em vez de um.' },
        { value: num(data[3]!.value, what.unit, 0), why: 'Repetiu o valor da quarta semana.' },
        { value: num(Math.round((base + next) / 2), what.unit, 0), why: 'Calculou a média entre o início e o fim.' },
        { value: num(step, what.unit, 0), why: 'Apresentou apenas o crescimento semanal.' },
      ],
      solution: solution({
        formulaName: 'Crescimento constante',
        formulaTex: 'V_{n+1} = V_n + r',
        concept: 'Quando o gráfico de linhas é uma reta, o crescimento por período é constante. Descubra o ritmo e some uma vez.',
        substitutionTex: `r = ${data[1]!.value} - ${data[0]!.value} = ${step}`,
        steps: [
          `Ritmo de crescimento: ${step} ${what.unit} por semana.`,
          `Quarta semana: ${data[3]!.value} ${what.unit}.`,
          `Quinta semana: ${data[3]!.value} + ${step} = ${next} ${what.unit}.`,
        ],
        resultTex: `V_5 = ${next}\\ \\text{${what.unit}}`,
        pitfalls: ['Somar o ritmo duas vezes.', 'Usar o último valor sem avançar o período.'],
        tip: 'Confira se as diferenças entre termos consecutivos são iguais: isso confirma a reta.',
      }),
      sig: `proj-${what.o}|${base}|${step}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   10. Dois períodos, frações diferentes
   ========================================================================= */
const compararDois: Gen = {
  id: 'gt-dois-periodos',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const labels = rng.sample(FLAVORS, 4);
    const a = series(rng, labels, 12, 45);
    const b = labels.map((label, i) => ({ label, value: Math.max(4, a[i]!.value + rng.pick([-16, -11, -7, 7, 11, 16])) }));
    const ta = a.reduce((s, d) => s + d.value, 0);
    const tb = b.reduce((s, d) => s + d.value, 0);
    const shareA = labels.map((_, i) => round((a[i]!.value / ta) * 100, 1));
    const shareB = labels.map((_, i) => round((b[i]!.value / tb) * 100, 1));
    let idx = 0;
    let bestDiff = -1;
    for (let i = 0; i < labels.length; i++) {
      const d = Math.abs(shareA[i]! - shareB[i]!);
      if (d > bestDiff) {
        bestDiff = d;
        idx = i;
      }
    }
    const diff = round(Math.abs(shareA[idx]! - shareB[idx]!), 1);
    const higher = shareA[idx]! > shareB[idx]! ? 'primeira' : 'segunda';
    const draft: Draft = {
      modelId: 'gt-dois-periodos',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Um gráfico de colunas mostra os sabores de vitamina mais vendidos em duas semanas. Na primeira semana foram ${ta} copos e na segunda, ${tb} copos. O sabor “${labels[idx]}” teve ${a[idx]!.value} copos na primeira semana e ${b[idx]!.value} na segunda. Em qual semana esse sabor representou a maior fração das vendas e qual é a diferença, em pontos percentuais, entre essas duas frações?`,
      figure: {
        kind: 'column',
        title: 'Vitaminas vendidas por semana',
        data: labels.map((label, i) => ({ label, value: a[i]!.value, extra: `${b[i]!.value} na 2ª semana` })),
        unit: 'copos',
        highlight: idx,
      },
      answer: textV(`${higher} semana, ${fmt(diff, 1)} p.p.`),
      distractors: [
        { value: textV(`${higher === 'primeira' ? 'segunda' : 'primeira'} semana, ${fmt(diff, 1)} p.p.`), why: 'Inverteu qual semana teve a maior fração.' },
        { value: textV(`primeira semana, ${fmt(Math.abs(a[idx]!.value - b[idx]!.value), 1)} p.p.`), why: 'Comparou as quantidades vendidas em vez das frações do total.' },
        { value: textV(`${higher} semana, ${fmt(round(shareA[idx]! + shareB[idx]!, 1), 1)} p.p.`), why: 'Somou as duas porcentagens em vez de subtraí-las.' },
        { value: textV(`as duas semanas, 0 p.p.`), why: 'Presumiu frações iguais sem calcular, o que só aconteceria se os totais fossem proporcionais.' },
      ],
      solution: solution({
        formulaName: 'Comparação de frações com totais diferentes',
        formulaTex: 'p = \\frac{f}{N} \\cdot 100',
        concept:
          'A maior quantidade não significa a maior fração. Com totais diferentes, é preciso calcular a porcentagem de cada semana antes de comparar.',
        substitutionTex: `p_1 = \\frac{${a[idx]!.value}}{${ta}} \\cdot 100, \\quad p_2 = \\frac{${b[idx]!.value}}{${tb}} \\cdot 100`,
        steps: [
          `Primeira semana: ${a[idx]!.value} ÷ ${ta} = ${fmt(a[idx]!.value / ta, 3)} → ${fmt(shareA[idx]!, 1)}%.`,
          `Segunda semana: ${b[idx]!.value} ÷ ${tb} = ${fmt(b[idx]!.value / tb, 3)} → ${fmt(shareB[idx]!, 1)}%.`,
          `Diferença: ${fmt(Math.max(shareA[idx]!, shareB[idx]!), 1)} − ${fmt(Math.min(shareA[idx]!, shareB[idx]!), 1)} = ${fmt(diff, 1)} pontos percentuais.`,
          `A maior fração é da ${higher} semana.`,
        ],
        resultTex: `${higher}\\ \\text{semana}, \\ ${fmt(diff, 1)}\\ \\text{p.p.}`,
        pitfalls: ['Comparar frequências absolutas ignorando os totais.', 'Confundir ponto percentual com porcentagem.'],
        tip: 'Totais diferentes? Converta tudo em porcentagem antes de comparar.',
      }),
      sig: `dois-${labels.join(',')}|${a.map((d) => d.value).join(',')}|${b.map((d) => d.value).join(',')}|${idx}`,
    };
    return finalize(rng, draft);
  },
};

export const chartsGens: Gen[] = [
  comparar,
  total,
  setores,
  linhas,
  tabelaFrequencia,
  relativa,
  duplaEntrada,
  afirmativas,
  projecao,
  compararDois,
];
