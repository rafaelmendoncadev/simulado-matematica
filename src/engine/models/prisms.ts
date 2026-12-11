import { Rng } from '../../lib/rng';
import { fmt, round } from '../../lib/utils';
import {
  PI_NOTE,
  choosePiStyle,
  finalize,
  moneyV,
  num,
  piValue,
  texUnit,
  textV,
  type Draft,
} from '../core';
import { solution, type Gen } from './common';
import type { Figure, Question } from '../../types';

const TOPIC = 'prismas-cilindros' as const;

/* =========================================================================
   1. Volume do prisma retangular
   ========================================================================= */
const BOXES = [
  { obj: 'uma caixa de mudanças', unit: 'cm', ask: 'Qual é o volume dessa caixa?' },
  { obj: 'um aquário de vidro', unit: 'cm', ask: 'Qual é a capacidade desse aquário, em $\\text{cm}^3$?' },
  { obj: 'um bloco de concreto', unit: 'dm', ask: 'Qual é o volume desse bloco?' },
  { obj: 'uma sala retangular', unit: 'm', ask: 'Qual é o volume de ar dessa sala?' },
  { obj: 'uma piscina de vinil', unit: 'm', ask: 'Qual é a capacidade de água dessa piscina, em $\\text{m}^3$?' },
  { obj: 'um palete de madeira', unit: 'cm', ask: 'Qual é o volume ocupado pelo palete?' },
];

const volumePrisma: Gen = {
  id: 'pc-volume-prisma',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(BOXES);
    const big = ctx.unit === 'm';
    const a = rng.int(big ? 4 : 4, big ? 9 : 14);
    const b = rng.int(big ? 3 : 3, big ? 7 : 11);
    const c = rng.int(big ? 2 : 2, big ? 4 : 9);
    const V = a * b * c;
    const u = `${ctx.unit}³`;
    const figure: Figure = {
      kind: 'solid',
      solid: 'prisma-retangular',
      dims: { a: `${a} ${ctx.unit}`, b: `${b} ${ctx.unit}`, c: `${c} ${ctx.unit}` },
    };
    const draft: Draft = {
      modelId: 'pc-volume-prisma',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${cap(ctx.obj)} tem formato de prisma retangular (paralelepípedo) com ${a} ${ctx.unit} de comprimento, ${b} ${ctx.unit} de largura e ${c} ${ctx.unit} de altura. ${ctx.ask}`,
      figure,
      answer: num(V, u, 0),
      distractors: [
        { value: num(a * b, `${ctx.unit}²`, 0), why: 'Multiplicou só comprimento e largura, encontrando a área da base em vez do volume.' },
        { value: num(2 * (a * b + a * c + b * c), u, 0), why: 'Calculou a área total do prisma, confundindo área com volume.' },
        { value: num(4 * (a + b + c), u, 0), why: 'Somou as arestas do prisma, o que não tem relação com volume.' },
        { value: num(round(V / 2, 1), u, 1), why: 'Dividiu o produto por 2, como se fosse área de triângulo.' },
      ],
      solution: solution({
        formulaName: 'Volume do prisma retangular',
        formulaTex: 'V = a \\cdot b \\cdot c',
        concept:
          'No prisma retangular o volume é o produto das três dimensões: comprimento, largura e altura. É o mesmo que multiplicar a área da base pela altura.',
        substitutionTex: `V = ${a} \\cdot ${b} \\cdot ${c}`,
        steps: [
          `Área da base: $A_b = ${a} \\cdot ${b} = ${fmt(a * b, 0)}\\ \\text{${ctx.unit}}^2$.`,
          `Volume: $V = A_b \\cdot ${c} = ${fmt(a * b, 0)} \\cdot ${c} = ${fmt(V, 0)}\\ \\text{${ctx.unit}}^3$.`,
        ],
        resultTex: `V = ${fmt(V, 0)}\\ \\text{${ctx.unit}}^3`,
        pitfalls: [
          'Usar a fórmula da área total no lugar do volume.',
          'Esquecer uma das dimensões do produto.',
        ],
        tip: 'Volume sempre usa três dimensões multiplicadas. Se aparecer soma ou apenas duas medidas, o resultado é área ou comprimento.',
      }),
      sig: `${ctx.obj}|${a}|${b}|${c}`,
    };
    return finalize(rng, draft);
  },
};

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* =========================================================================
   2. Volume do cilindro
   ========================================================================= */
const CANS = [
  { obj: 'uma lata cilíndrica de tinta', unit: 'cm' },
  { obj: 'um tambor de óleo', unit: 'dm' },
  { obj: 'um copo cilíndrico', unit: 'cm' },
  { obj: 'uma vela cilíndrica', unit: 'cm' },
  { obj: 'um pote de sorvete', unit: 'cm' },
  { obj: 'um poço cilíndrico', unit: 'm' },
];

const volumeCilindro: Gen = {
  id: 'pc-volume-cilindro',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(CANS);
    const r = rng.int(2, ctx.unit === 'm' ? 5 : 9);
    const h = rng.int(4, ctx.unit === 'm' ? 12 : 25);
    const k = r * r * h;
    const style = choosePiStyle(rng, k);
    const u = `${ctx.unit}³`;
    const answer = piValue(style, k, u);
    const draft: Draft = {
      modelId: 'pc-volume-cilindro',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${cap(ctx.obj)} tem formato de cilindro reto com raio da base medindo ${r} ${ctx.unit} e altura medindo ${h} ${ctx.unit}. ${PI_NOTE[style]} Qual é o volume desse cilindro?`,
      figure: {
        kind: 'solid',
        solid: 'cilindro',
        dims: { r: `${r} ${ctx.unit}`, h: `${h} ${ctx.unit}` },
        note: 'Cilindro reto',
      },
      answer,
      distractors: [
        { value: piValue(style, r * h, u), why: 'Esqueceu de elevar o raio ao quadrado: usou $\\pi r h$ em vez de $\\pi r^2 h$.' },
        { value: piValue(style, 4 * k, u), why: 'Elevou o diâmetro ao quadrado no lugar do raio, o que multiplica o resultado por 4.' },
        { value: piValue(style, 2 * r * h, u), why: 'Aplicou a fórmula da área lateral ($2\\pi r h$) em um problema de volume.' },
        { value: num(round(r * r, 0), u), why: 'Parou na área da base ($\\pi r^2$) e esqueceu de multiplicar pela altura.' },
      ],
      solution: solution({
        formulaName: 'Volume do cilindro',
        formulaTex: 'V = \\pi r^2 h',
        concept:
          'O cilindro tem volume igual à área da base circular ($A_b = \\pi r^2$) multiplicada pela altura. Cuidado: o raio entra elevado ao quadrado.',
        substitutionTex: `V = \\pi \\cdot ${r}^2 \\cdot ${h}`,
        steps: [
          `Base: $A_b = \\pi \\cdot ${r}^2 = ${fmt(r * r, 0)}\\pi\\ \\text{${ctx.unit}}^2$.`,
          `Volume: $V = ${fmt(r * r, 0)}\\pi \\cdot ${h} = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}$.`,
          style === 'approx'
            ? `Usando $\\pi = 3{,}14$: $V = ${fmt(k, 0)} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}$.`
            : `Mantendo $\\pi$ na resposta: $V = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}$.`,
        ],
        resultTex: style === 'approx' ? `V = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}` : `V = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}`,
        pitfalls: [
          'Usar o diâmetro no lugar do raio: $\\pi (2r)^2 h = 4\\pi r^2 h$.',
          'Não elevar o raio ao quadrado.',
          'Dividir por 3, o que só acontece em cones e pirâmides.',
        ],
        tip: 'Decore a base circular: $\\pi r^2$. Depois é só multiplicar pela altura.',
      }),
      sig: `${ctx.obj}|${r}|${h}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   3. Identificação e elementos dos sólidos
   ========================================================================= */
const identificacao: Gen = {
  id: 'pc-identificacao',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const variant = rng.int(0, 2);
    if (variant === 0) {
      const n = rng.int(5, 10);
      const names: Record<number, string> = { 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal', 9: 'eneagonal', 10: 'decagonal' };
      const F = n + 2;
      const V = 2 * n;
      const A = 3 * n;
      const ok = `${F} faces, ${V} vértices e ${A} arestas`;
      const draft: Draft = {
        modelId: 'pc-identificacao',
        topic: TOPIC,
        difficulty: 'facil',
        statement: `Um prisma tem base ${names[n]}. Quais são, corretamente, o número de faces, de vértices e de arestas desse prisma?`,
        answer: textV(ok),
        distractors: [
          { value: textV(`${F} faces, ${A} vértices e ${V} arestas`), why: 'Trocou a contagem de vértices com a de arestas.' },
          { value: textV(`${F + 1} faces, ${V} vértices e ${A} arestas`), why: 'Contou uma base a mais ao somar as faces.' },
          { value: textV(`${F} faces, ${V} vértices e ${A - n} arestas`), why: 'Esqueceu as arestas de uma das bases.' },
          { value: textV(`${n} faces, ${V} vértices e ${A} arestas`), why: 'Usou o número de lados da base como total de faces.' },
        ],
        solution: solution({
          formulaName: 'Elementos de um prisma',
          formulaTex: 'F = n + 2, \\quad V = 2n, \\quad A = 3n',
          concept:
            'Num prisma de base n-gonal há 2 bases e n faces laterais, o que dá $n+2$ faces. Cada base tem $n$ vértices ($2n$ no total) e cada base tem $n$ arestas mais as $n$ arestas laterais ($3n$).',
          substitutionTex: `n = ${n}`,
          steps: [
            `Faces: $n + 2 = ${n} + 2 = ${F}$.`,
            `Vértices: $2n = ${V}$.`,
            `Arestas: $3n = ${A}$.`,
            `Conferência com Euler: $V - A + F = ${V} - ${A} + ${F} = 2$. ✔`,
          ],
          resultTex: ok,
          pitfalls: ['Esquecer que as duas bases contam como faces.', 'Confundir vértices com arestas.'],
          tip: 'Grave o trio $(n+2,\\ 2n,\\ 3n)$ e confira sempre com a relação de Euler.',
        }),
        sig: `prisma-${n}`,
      };
      return finalize(rng, draft);
    }
    if (variant === 1) {
      const items = [
        { ok: 'cilindro', desc: 'duas bases circulares congruentes e paralelas e uma superfície curva', wrong: ['cone', 'esfera', 'prisma triangular', 'tronco de cone'] },
        { ok: 'prisma', desc: 'duas bases poligonais congruentes e paralelas e faces laterais retangulares', wrong: ['pirâmide', 'cilindro', 'tronco de pirâmide', 'paralelepípedo'] },
        { ok: 'cone', desc: 'uma base circular e um vértice externo, chamado ápice, ligado a todos os pontos da circunferência', wrong: ['cilindro', 'esfera', 'tronco de cone', 'pirâmide triangular'] },
        { ok: 'tronco de cone', desc: 'duas bases circulares paralelas e de raios diferentes, ligadas por uma superfície curva', wrong: ['cone', 'cilindro', 'esfera', 'tronco de pirâmide'] },
      ];
      const it = rng.pick(items);
      const draft: Draft = {
        modelId: 'pc-identificacao',
        topic: TOPIC,
        difficulty: 'facil',
        statement: `Um sólido geométrico é descrito por ter ${it.desc}. Qual é esse sólido?`,
        answer: textV(it.ok),
        distractors: it.wrong.map((w) => ({ value: textV(w), why: `A descrição não bate: o sólido “${w}” tem outra composição de bases e superfície.` })),
        solution: solution({
          formulaName: 'Reconhecimento de sólidos',
          formulaTex: '\\text{bases} + \\text{superfície} \\Rightarrow \\text{sólido}',
          concept:
            'Cada sólido de revolução ou de face plana é identificado pelas bases (quantidade e formato) e pela superfície que as liga (plana ou curva).',
          substitutionTex: '\\text{descrição do enunciado}',
          steps: [
            `Identifique as bases: ${it.desc.split(' e ').slice(0, 2).join(' e ')}.`,
            `A resposta é ${it.ok}, pois somente esse sólido reúne essas características.`,
          ],
          resultTex: `\\text{${it.ok}}`,
          pitfalls: ['Não verificar se as bases têm raios iguais ou diferentes.', 'Ignorar se há um ápice (vértice único).'],
          tip: 'Pergunte-se sempre: quantas bases, que formato, e há vértice único? Isso resolve qualquer identificação.',
        }),
        sig: `desc-${it.ok}`,
      };
      return finalize(rng, draft);
    }
    const s = rng.int(3, 9);
    const h = rng.int(3, 12);
    const base = rng.pick(['quadrada', 'retangular', 'triangular', 'hexagonal']);
    const lateral = base === 'triangular' ? 3 : base === 'hexagonal' ? 6 : 4;
    const faces = lateral + 2;
    const draft: Draft = {
      modelId: 'pc-identificacao',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Um prisma de base ${base} tem aresta da base medindo ${s} unidades e altura de ${h} unidades. Quantas faces laterais e quantas faces totais esse prisma possui?`,
      answer: textV(`${lateral} faces laterais e ${faces} faces totais`),
      distractors: [
        { value: textV(`${lateral + 2} faces laterais e ${faces} faces totais`), why: 'Somou as bases como se fossem faces laterais.' },
        { value: textV(`${lateral} faces laterais e ${lateral} faces totais`), why: 'Esqueceu de contar as duas bases no total de faces.' },
        { value: textV(`${lateral * 2} faces laterais e ${faces} faces totais`), why: 'Duplicou as faces laterais pensando em arestas.' },
        { value: textV(`${lateral} faces laterais e ${faces + 1} faces totais`), why: 'Contou uma base extra.' },
      ],
      solution: solution({
        formulaName: 'Faces de um prisma',
        formulaTex: 'F_{total} = F_{lateral} + 2',
        concept: 'Cada lado da base gera uma face lateral. As duas bases completam o total de faces.',
        substitutionTex: `F_{lat} = ${lateral}`,
        steps: [
          `Base ${base} tem ${lateral} lado(s), logo ${lateral} face(s) lateral(is).`,
          `Total: $${lateral} + 2 = ${faces}$ faces.`,
        ],
        resultTex: `${lateral} + 2 = ${faces}`,
        pitfalls: ['Confundir número de lados da base com número de arestas.'],
        tip: 'Desenhe a base e conte os lados: é o número de faces laterais.',
      }),
      sig: `faces-${base}-${lateral}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   4. Área lateral do cilindro
   ========================================================================= */
const LABELS = [
  { obj: 'um rótulo de uma lata cilíndrica', unit: 'cm', note: 'Despreze as bordas de sobreposição.' },
  { obj: 'um tubo cilíndrico de papelão', unit: 'cm', note: 'O tubo não tem tampas.' },
  { obj: 'a superfície curva de uma chaminé cilíndrica', unit: 'm', note: 'A chaminé não leva revestimento nas bases.' },
  { obj: 'uma coluna cilíndrica que será envelopada com vinil', unit: 'm', note: 'Somente a parte curva será coberta.' },
];

const areaLateralCilindro: Gen = {
  id: 'pc-area-lateral-cilindro',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(LABELS);
    const r = rng.int(3, ctx.unit === 'm' ? 6 : 12);
    const h = rng.int(5, ctx.unit === 'm' ? 9 : 30);
    const k = 2 * r * h;
    const style = choosePiStyle(rng, k);
    const u = `${ctx.unit}²`;
    const draft: Draft = {
      modelId: 'pc-area-lateral-cilindro',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Para produzir ${ctx.obj} usa-se uma chapa retangular que envolve exatamente a superfície lateral do cilindro, cujo raio da base mede ${r} ${ctx.unit} e cuja altura mede ${h} ${ctx.unit}. ${ctx.note} ${PI_NOTE[style]} Qual é a área lateral desse cilindro?`,
      figure: { kind: 'solid', solid: 'cilindro', dims: { r: `${r} ${ctx.unit}`, h: `${h} ${ctx.unit}` } },
      answer: piValue(style, k, u),
      distractors: [
        { value: piValue(style, r * h, u), why: 'Esqueceu o fator 2 da circunferência: usou $\\pi r h$.' },
        { value: piValue(style, 2 * r * r, u), why: 'Somou as áreas das duas bases em vez de calcular a superfície lateral.' },
        { value: piValue(style, r * r * h, u), why: 'Confundiu área com volume ($\\pi r^2 h$).' },
        { value: piValue(style, 2 * r * (h + r), u), why: 'Calculou a área total, incluindo as tampas que não existem.' },
      ],
      solution: solution({
        formulaName: 'Área lateral do cilindro',
        formulaTex: 'A_l = 2\\pi r h',
        concept:
          'Planificando o cilindro, a superfície lateral vira um retângulo cuja largura é o perímetro da base ($2\\pi r$) e cuja altura é a altura do cilindro.',
        substitutionTex: `A_l = 2 \\cdot \\pi \\cdot ${r} \\cdot ${h}`,
        steps: [
          `Perímetro da base: $C = 2\\pi r = ${fmt(2 * r, 0)}\\pi\\ \\text{${ctx.unit}}$.`,
          `Área lateral: $A_l = C \\cdot h = ${fmt(2 * r, 0)}\\pi \\cdot ${h} = ${fmt(k, 0)}\\pi\\ \\text{${ctx.unit}}^2$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $A_l = ${fmt(k, 0)} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{${ctx.unit}}^2$.`
            : `Mantendo $\\pi$: $A_l = ${fmt(k, 0)}\\pi\\ \\text{${ctx.unit}}^2$.`,
        ],
        resultTex: style === 'approx' ? `A_l = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{${ctx.unit}}^2` : `A_l = ${fmt(k, 0)}\\pi\\ \\text{${ctx.unit}}^2`,
        pitfalls: ['Usar $\\pi r^2$ (área da base) no lugar de $2\\pi r h$.', 'Somar as bases quando o problema pede só a parte curva.'],
        tip: 'Área lateral = (comprimento da circunferência) × altura. A palavra “lateral” indica que as tampas ficam fora.',
      }),
      sig: `${ctx.obj}|${r}|${h}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   5. Área total do cilindro (com diâmetro no enunciado)
   ========================================================================= */
const areaTotalCilindro: Gen = {
  id: 'pc-area-total-cilindro',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const r = rng.int(3, 9);
    const d = 2 * r;
    const h = rng.int(5, 20);
    const k = 2 * r * (r + h);
    const style = choosePiStyle(rng, k);
    const u = 'cm²';
    const obj = rng.pick([
      'uma lata fechada de leite em pó',
      'um cilindro metálico fechado',
      'uma lata de conservas',
      'um reservatório cilíndrico fechado',
    ]);
    const draft: Draft = {
      modelId: 'pc-area-total-cilindro',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj)} tem formato de cilindro reto com ${d} cm de diâmetro da base e ${h} cm de altura. Para fabricar essa peça será usada chapa metálica sem desperdício. ${PI_NOTE[style]} Qual é a área total da chapa necessária?`,
      figure: { kind: 'solid', solid: 'cilindro', dims: { d: `${d} cm`, h: `${h} cm` }, note: 'O diâmetro mede o dobro do raio.' },
      answer: piValue(style, k, u),
      distractors: [
        { value: piValue(style, 2 * r * h, u), why: 'Calculou apenas a área lateral e esqueceu as duas tampas.' },
        { value: piValue(style, r * r + 2 * r * h, u), why: 'Contou uma única base circular.' },
        { value: piValue(style, k / 2, u), why: 'Aplicou a fórmula da área total do cone, $\\pi r (r + g)$, sem o fator 2.' },
        { value: piValue(style, 2 * d * (d + h), u), why: 'Manteve o diâmetro na fórmula do raio, quadruplicando partes do cálculo.' },
      ],
      solution: solution({
        formulaName: 'Área total do cilindro',
        formulaTex: 'A_t = 2\\pi r (r + h)',
        concept:
          'A área total soma a superfície lateral com as duas bases: $A_t = 2\\pi r h + 2\\pi r^2 = 2\\pi r (r + h)$. O enunciado dá o diâmetro, então o primeiro passo é achar o raio.',
        substitutionTex: `r = \\frac{${d}}{2} = ${r}, \\quad A_t = 2\\pi \\cdot ${r} \\cdot (${r} + ${h})`,
        steps: [
          `Raio: $r = ${d} \\div 2 = ${r}$ cm.`,
          `Fator entre parênteses: $r + h = ${r} + ${h} = ${r + h}$.`,
          `Área total: $A_t = 2\\pi \\cdot ${r} \\cdot ${r + h} = ${fmt(k, 0)}\\pi\\ \\text{cm}^2$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $A_t = ${fmt(k, 0)} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2$.`
            : `Mantendo $\\pi$: $A_t = ${fmt(k, 0)}\\pi\\ \\text{cm}^2$.`,
        ],
        resultTex: style === 'approx' ? `A_t = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2` : `A_t = ${fmt(k, 0)}\\pi\\ \\text{cm}^2`,
        pitfalls: ['Usar o diâmetro como se fosse o raio.', 'Esquecer uma das duas bases circulares.'],
        tip: 'Quando o enunciado der diâmetro, riscar e escrever o raio ao lado evita o erro mais comum da questão.',
      }),
      sig: `${d}|${h}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   6. Capacidade em litros
   ========================================================================= */
const capacidade: Gen = {
  id: 'pc-capacidade-litros',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const r = rng.int(3, 8);
    const h = rng.int(8, 20);
    const k = r * r * h;
    const liters = round(k * 3.14, 2);
    const obj = rng.pick([
      { o: 'um tambor cilíndrico vazio', q: 'Quantos litros de água esse tambor comporta quando totalmente cheio?' },
      { o: 'uma cisterna cilíndrica enterrada', q: 'Qual é a capacidade dessa cisterna, em litros?' },
      { o: 'um reservatório cilíndrico de um posto de lavagem', q: 'Quantos litros cabem nesse reservatório?' },
    ]);
    const draft: Draft = {
      modelId: 'pc-capacidade-litros',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj.o)} tem raio interno da base medindo ${r} dm e altura interna de ${h} dm. Considere $\\pi = 3{,}14$ e que $1\\ \\text{dm}^3 = 1\\ \\text{L}$. ${obj.q}`,
      figure: { kind: 'solid', solid: 'cilindro', dims: { r: `${r} dm`, h: `${h} dm` }, note: 'Medidas internas (desprezando a espessura da parede).' },
      answer: num(liters, 'L', 2),
      distractors: [
        { value: num(k, 'L', 0), why: 'Multiplicou $r^2 h$ mas esqueceu de incluir o $\\pi$.' },
        { value: num(round(3.14 * r * h, 2), 'L', 2), why: 'Usou $\\pi r h$, isto é, esqueceu de elevar o raio ao quadrado.' },
        { value: num(round(liters * 4, 2), 'L', 2), why: 'Trocou o raio pelo diâmetro, multiplicando o resultado por 4.' },
        { value: num(round(liters / 10, 2), 'L', 2), why: 'Fez a conversão de $\\text{dm}^3$ para litros dividindo por 10.' },
      ],
      solution: solution({
        formulaName: 'Volume do cilindro e conversão para litros',
        formulaTex: 'V = \\pi r^2 h, \\quad 1\\ \\text{dm}^3 = 1\\ \\text{L}',
        concept:
          'Como todas as medidas já estão em decímetros, o volume sai em $\\text{dm}^3$, que equivale exatamente a litros, sem precisar de nenhuma outra conversão.',
        substitutionTex: `V = 3{,}14 \\cdot ${r}^2 \\cdot ${h}`,
        steps: [
          `$r^2 = ${r}^2 = ${r * r}$.`,
          `$V = 3{,}14 \\cdot ${r * r} \\cdot ${h} = ${fmt(liters, 2)}\\ \\text{dm}^3$.`,
          `Convertendo: ${fmt(liters, 2)} $\\text{dm}^3$ = ${fmt(liters, 2)} litros.`,
        ],
        resultTex: `V = ${fmt(liters, 2)}\\ \\text{L}`,
        pitfalls: ['Converter de dm³ para L dividindo por 1000 (isso vale para cm³).', 'Esquecer o π.'],
        tip: 'Decore as equivalências: $1\\ \\text{m}^3 = 1000\\ \\text{L}$ e $1\\ \\text{dm}^3 = 1\\ \\text{L}$; $1000\\ \\text{cm}^3 = 1\\ \\text{L}$',
      }),
      sig: `${r}|${h}|${obj.o}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   7. Dimensão faltante a partir do volume
   ========================================================================= */
const dimensaoFaltante: Gen = {
  id: 'pc-dimensao-faltante',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const a = rng.int(4, 12);
    const b = rng.int(3, 10);
    const c = rng.int(3, 12);
    const V = a * b * c;
    const kind = rng.int(0, 1);
    const obj = rng.pick(['caixa organizadora', 'bloco de espuma', 'tijolo ecológico', 'caixa de som embutida']);
    const draft: Draft = {
      modelId: 'pc-dimensao-faltante',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement:
        kind === 0
          ? `Um ${obj} tem formato de prisma retangular, volume de ${V} $\\text{cm}^3$ e base com ${a} cm de comprimento e ${b} cm de largura. Qual é a altura desse prisma?`
          : `Um ${obj} tem formato de prisma retangular, volume de ${V} $\\text{cm}^3$ e altura de ${c} cm. Sabendo que a largura é ${b} cm, qual é o comprimento da base?`,
      figure: {
        kind: 'solid',
        solid: 'prisma-retangular',
        dims:
          kind === 0
            ? { a: `${a} cm`, b: `${b} cm`, c: '? ' }
            : { a: '?', b: `${b} cm`, c: `${c} cm` },
        note: `Volume = ${V} cm³`,
      },
      answer: num(kind === 0 ? c : a, 'cm', 0),
      distractors: (() => {
        const known = kind === 0 ? [a, b] : [b, c];
        return [
          { value: num(V / known[0], 'cm', 0), why: 'Dividiu o volume por uma única dimensão, esquecendo a outra.' },
          { value: num(V / known[1], 'cm', 0), why: 'Dividiu pela outra dimensão conhecida e esqueceu a primeira.' },
          { value: num(known[0] * known[1], 'cm', 0), why: 'Calculou a área da base e parou ali, sem dividir o volume.' },
          { value: num(round(V / (known[0] + known[1]), 1), 'cm', 1), why: 'Dividiu pela soma das dimensões em vez do produto.' },
        ];
      })(),
      solution: solution({
        formulaName: 'Isolando uma dimensão do prisma',
        formulaTex: 'V = A_b \\cdot h \\Rightarrow h = \\frac{V}{A_b}',
        concept:
          'Conhecendo o volume e a área da base, a dimensão faltante é obtida por uma divisão. É a mesma conta do volume, só que ao contrário.',
        substitutionTex: kind === 0 ? `h = \\frac{${V}}{${a} \\cdot ${b}}` : `a = \\frac{${V}}{${b} \\cdot ${c}}`,
        steps: [
          kind === 0
            ? `Área da base: $A_b = ${a} \\cdot ${b} = ${a * b}\\ \\text{cm}^2$.`
            : `Área da secção conhecida: $${b} \\cdot ${c} = ${b * c}\\ \\text{cm}^2$.`,
          kind === 0
            ? `Altura: $h = ${V} \\div ${a * b} = ${c}\\ \\text{cm}$.`
            : `Comprimento: $a = ${V} \\div ${b * c} = ${a}\\ \\text{cm}$.`,
          `Prova real: $${V} = ${a} \\cdot ${b} \\cdot ${c}$. ✔`,
        ],
        resultTex: `\\text{dimensão} = ${kind === 0 ? c : a}\\ \\text{cm}`,
        pitfalls: ['Dividir pela soma das medidas.', 'Não isolar a incógnita corretamente.'],
        tip: 'Depois de achar a dimensão, multiplique as três e confira se volta ao volume do enunciado.',
      }),
      sig: `${a}|${b}|${c}|${kind}|${obj}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   8. Planificação
   ========================================================================= */
const planificacao: Gen = {
  id: 'pc-planificacao',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    if (rng.chance(0.5)) {
      const r = rng.int(3, 12);
      const h = rng.int(6, 20);
      const L = round(2 * 3.14 * r, 2);
      const draft: Draft = {
        modelId: 'pc-planificacao',
        topic: TOPIC,
        difficulty: 'intermediario',
        statement: `Ao planificar um cilindro reto, a superfície lateral vira um retângulo de ${fmt(L, 2)} cm de comprimento por ${h} cm de altura. Sabendo que esse comprimento é exatamente a circunferência da base e usando $\\pi = 3{,}14$, qual é o raio da base desse cilindro?`,
        figure: {
          kind: 'solid',
          solid: 'cilindro',
          dims: { r: '? ', h: `${h} cm`, c: fmt(L, 2) + ' cm' },
          note: 'Na planificação, o retângulo lateral tem comprimento $2\\pi r$.',
        },
        answer: num(r, 'cm', 0),
        distractors: [
          { value: num(2 * r, 'cm', 0), why: 'Dividiu o comprimento só por $\\pi$, esquecendo o fator 2.' },
          { value: num(round(L / 2, 2), 'cm', 2), why: 'Dividiu o comprimento por 2 e não usou $\\pi$.' },
          { value: num(round(3.14 * r, 2), 'cm', 2), why: 'Multiplicou o raio por $\\pi$ em vez de dividir.' },
          { value: num(round(r / 2, 2), 'cm', 2), why: 'Dividiu por 4 em vez de dividir por $2\\pi$.' },
        ],
        solution: solution({
          formulaName: 'Circunferência da base na planificação',
          formulaTex: 'C = 2\\pi r \\Rightarrow r = \\frac{C}{2\\pi}',
          concept:
            'O retângulo que aparece na planificação do cilindro tem largura igual à circunferência da base. Igualando os dois, encontramos o raio.',
          substitutionTex: `r = \\frac{${fmt(L, 2)}}{2 \\cdot 3{,}14}`,
          steps: [
            `$2\\pi = 2 \\cdot 3{,}14 = 6{,}28$.`,
            `$r = ${fmt(L, 2)} \\div 6{,}28 = ${r}$ cm.`,
            `Conferindo: $2 \\cdot 3{,}14 \\cdot ${r} = ${fmt(L, 2)}$ cm. ✔`,
          ],
          resultTex: `r = ${r}\\ \\text{cm}`,
          pitfalls: ['Confundir comprimento da circunferência com área.', 'Dividir por $\\pi$ esquecendo o 2.'],
          tip: 'Sempre que aparecer “planificação de cilindro”, lembre: retângulo = $2\\pi r$ por $h$.',
        }),
        sig: `plan-${r}|${h}`,
      };
      return finalize(rng, draft);
    }
    const base = rng.pick(['quadrada', 'hexagonal', 'triangular', 'pentagonal']);
    const sides = { quadrada: 4, hexagonal: 6, triangular: 3, pentagonal: 5 }[base]!;
    const ok = base === 'quadrada' ? 'pirâmide de base quadrada' : `pirâmide de base ${base}`;
    const draft: Draft = {
      modelId: 'pc-planificacao',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `A planificação de um sólido é formada por um polígono de ${sides} lados e por ${sides} triângulos que compartilham um vértice comum. Que sólido é esse?`,
      answer: textV(ok),
      distractors: [
        { value: textV(`prisma de base ${base}`), why: 'O prisma tem duas bases poligonais e faces laterais retangulares, não triângulos.' },
        { value: textV('cone'), why: 'O cone tem base circular e superfície curva planificada em setor circular.' },
        { value: textV(`tronco de pirâmide de base ${base}`), why: 'O tronco tem dois polígonos paralelos e faces laterais trapezoidais.' },
        { value: textV('cilindro'), why: 'A planificação do cilindro traz dois círculos e um retângulo.' },
      ],
      solution: solution({
        formulaName: 'Planificação de pirâmides',
        formulaTex: 'F_{total} = 1\\ (\\text{base}) + n\\ (\\text{triângulos})',
        concept:
          'Pirâmides têm uma única base e faces laterais triangulares que se encontram no ápice. Por isso a planificação mostra um polígono cercado de triângulos.',
        substitutionTex: `n = ${sides}`,
        steps: [
          `Um polígono = 1 base (não há segunda base, o que elimina os prismas).`,
          `${sides} triângulos com vértice comum = ${sides} faces laterais, logo a base tem ${sides} lados.`,
          `Total de faces: $1 + ${sides} = ${sides + 1}$.`,
        ],
        resultTex: `\\text{${ok}}`,
        pitfalls: ['Não reparar que existe uma única base.', 'Confundir triângulos com trapézios (tronco).'],
        tip: 'Na planificação: triângulos apontando para um mesmo ponto indicam ápice, ou seja, pirâmide.',
      }),
      sig: `plan-txt-${base}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   9. Prisma com base triangular / hexagonal
   ========================================================================= */
const prismaBaseSpecial: Gen = {
  id: 'pc-prisma-base',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    if (rng.chance(0.5)) {
      const b = 2 * rng.int(3, 8);
      const hb = rng.int(3, 9);
      const c = rng.int(10, 40);
      const Ab = (b * hb) / 2;
      const V = Ab * c;
      const obj = rng.pick(['uma calha de telha', 'uma cunha de mármore', 'um bloco de vidro triangular', 'uma barraca de acampamento']);
      const draft: Draft = {
        modelId: 'pc-prisma-base',
        topic: TOPIC,
        difficulty: 'intermediario',
        statement: `${cap(obj)} tem forma de prisma reto de base triangular. Cada triângulo da base tem base medindo ${b} cm e altura de ${hb} cm, e o comprimento do prisma é ${c} cm. Qual é o volume dessa peça?`,
        figure: {
          kind: 'solid',
          solid: 'prisma-triangular',
          dims: { a: `${b} cm`, b: `${hb} cm`, c: `${c} cm` },
          note: 'Prisma triangular reto',
        },
        answer: num(V, 'cm³', 0),
        distractors: [
          { value: num(b * hb * c, 'cm³', 0), why: 'Esqueceu de dividir por 2 a área do triângulo.' },
          { value: num(round(V / 3, 1), 'cm³', 1), why: 'Usou a fórmula da pirâmide, dividindo o volume por 3.' },
          { value: num((b + hb) * c, 'cm²', 0), why: 'Somou as dimensões do triângulo em vez de usar $\\frac{b \\cdot h}{2}$.' },
          { value: num(round(V / 2, 1), 'cm³', 1), why: 'Dividiu por 2 mais de uma vez.' },
        ],
        solution: solution({
          formulaName: 'Volume de prisma qualquer',
          formulaTex: 'V = A_b \\cdot h',
          concept:
            'Em todo prisma o volume é a área da base multiplicada pela distância entre as bases. Aqui a base é um triângulo, então $A_b = \\frac{b \\cdot h}{2}$ antes de tudo.',
          substitutionTex: `V = \\frac{${b} \\cdot ${hb}}{2} \\cdot ${c}`,
          steps: [
            `Área da base triangular: $A_b = \\frac{${b} \\cdot ${hb}}{2} = ${fmt(Ab, 0)}\\ \\text{cm}^2$.`,
            `Volume: $V = A_b \\cdot ${c} = ${fmt(Ab, 0)} \\cdot ${c} = ${fmt(V, 0)}\\ \\text{cm}^3$.`,
          ],
          resultTex: `V = ${fmt(V, 0)}\\ \\text{cm}^3`,
          pitfalls: ['Usar $b \\cdot h$ como área do triângulo.', 'Dividir por 3, o que vale para pirâmides.'],
          tip: 'Em prismas, calcule primeiro a área da base e só depois multiplique pelo comprimento.',
        }),
        sig: `tri-${b}|${hb}|${c}`,
      };
      return finalize(rng, draft);
    }
    const s = rng.int(3, 8);
    const ap = rng.int(2, 9);
    const h = rng.int(5, 25);
    const Ab = 3 * s * ap;
    const V = Ab * h;
    const draft: Draft = {
      modelId: 'pc-prisma-base',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Um bloco de granito tem forma de prisma hexagonal regular. A base hexagonal tem lado de ${s} cm e apótema de ${ap} cm, e a altura do bloco é ${h} cm. Qual é o volume do bloco?`,
      figure: {
        kind: 'solid',
        solid: 'prisma-hexagonal',
        dims: { a: `${s} cm`, ap: `${ap} cm`, c: `${h} cm` },
        note: 'Hexágono regular: $A_b = \\frac{P \\cdot ap}{2}$',
      },
      answer: num(V, 'cm³', 0),
      distractors: [
        { value: num(6 * s * ap * h, 'cm³', 0), why: 'Não dividiu por 2 na fórmula da área do hexágono.' },
        { value: num(s * ap * h, 'cm³', 0), why: 'Usou apenas um dos seis triângulos do hexágono como base.' },
        { value: num(round(V / 3, 0), 'cm³', 0), why: 'Aplicou o fator $\\frac{1}{3}$ da pirâmide.' },
        { value: num(3 * s * ap, 'cm³', 0), why: 'Parou na área da base e não multiplicou pela altura.' },
      ],
      solution: solution({
        formulaName: 'Área do hexágono regular e volume do prisma',
        formulaTex: 'A_b = \\frac{P \\cdot ap}{2}, \\quad V = A_b \\cdot h',
        concept:
          'A área de qualquer polígono regular é semiperímetro vezes apótema. Para o hexágono de lado $s$, o perímetro é $6s$, logo $A_b = 3 s \\cdot ap$.',
        substitutionTex: `A_b = \\frac{6 \\cdot ${s} \\cdot ${ap}}{2}`,
        steps: [
          `Perímetro: $P = 6 \\cdot ${s} = ${6 * s}$ cm.`,
          `Área da base: $A_b = \\frac{${6 * s} \\cdot ${ap}}{2} = ${fmt(Ab, 0)}\\ \\text{cm}^2$.`,
          `Volume: $V = ${fmt(Ab, 0)} \\cdot ${h} = ${fmt(V, 0)}\\ \\text{cm}^3$.`,
        ],
        resultTex: `V = ${fmt(V, 0)}\\ \\text{cm}^3`,
        pitfalls: ['Esquecer o apótema e usar o lado como se fosse a altura da base.', 'Não dividir o perímetro por 2.'],
        tip: 'Polígono regular = $\\frac{\\text{perímetro} \\times \\text{apótema}}{2}$. Decore essa fórmula única para todas as bases.',
      }),
      sig: `hex-${s}|${ap}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   10. Semelhança: razão entre cilindros
   ========================================================================= */
const razao: Gen = {
  id: 'pc-razao-cilindros',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const v0 = rng.pick([120, 150, 200, 250, 300, 400]);
    const factor = rng.pick([2, 3]);
    const unit = rng.pick(['mL', 'cm³']);
    const what = factor === 2 ? 'o dobro do raio' : 'o triplo do raio';
    const scale = factor * factor;
    const obj = rng.pick(['potes cilíndricos de iogurte', 'vasos cilíndricos idênticos na altura', 'latas de spray']);
    const draft: Draft = {
      modelId: 'pc-razao-cilindros',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Uma fábrica produz ${obj} com a mesma altura, mas o modelo maior tem ${what} da base. Se o modelo menor comporta ${v0} ${unit}, quantos ${unit} comporta o modelo maior?`,
      figure: {
        kind: 'solid',
        solid: 'cilindro',
        dims: { r: `r`, h: 'h' },
        note: `Modelo maior: raio ${factor}r e mesma altura h.`,
      },
      answer: num(v0 * scale, unit, 0),
      distractors: [
        { value: num(v0 * factor, unit, 0), why: 'Multiplicou o volume pela mesma razão do raio, ignorando que o raio está elevado ao quadrado.' },
        { value: num(v0 * factor ** 3, unit, 0), why: 'Elevou a razão ao cubo, como se todas as dimensões crescessem.' },
        { value: num(v0, unit, 0), why: 'Supôs que mudar o raio não altera a capacidade.' },
        { value: num(v0 * scale + v0, unit, 0), why: 'Somou o volume antigo em vez de aplicar a razão.' },
      ],
      solution: solution({
        formulaName: 'Razão de volumes quando só o raio muda',
        formulaTex: '\\frac{V_2}{V_1} = \\frac{\\pi (k r)^2 h}{\\pi r^2 h} = k^2',
        concept:
          'Como o raio aparece elevado ao quadrado na fórmula do volume, multiplicar o raio por $k$ multiplica o volume por $k^2$ quando a altura não muda.',
        substitutionTex: `k = ${factor} \\Rightarrow k^2 = ${scale}`,
        steps: [
          `Razão entre os volumes: $k^2 = ${factor}^2 = ${scale}$.`,
          `Novo volume: $V_2 = ${scale} \\cdot ${v0} = ${v0 * scale}$ ${unit}.`,
        ],
        resultTex: `V_2 = ${v0 * scale}\\ \\text{${unit}}`,
        pitfalls: ['Achar que o volume dobra quando o raio dobra.', 'Usar $k^3$ quando apenas uma dimensão muda.'],
        tip: 'Só o raio muda? Razão ao quadrado. Todas as dimensões mudam? Razão ao cubo.',
      }),
      sig: `${v0}|${factor}|${unit}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   11. Caixa sem tampa (área de vidro)
   ========================================================================= */
const caixaSemTampa: Gen = {
  id: 'pc-caixa-sem-tampa',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const a = rng.int(6, 18);
    const b = rng.int(4, 14);
    const c = rng.int(3, 12);
    const ok = a * b + 2 * a * c + 2 * b * c;
    const obj = rng.pick([
      { o: 'um aquário sem tampa', sub: 'sem a face superior' },
      { o: 'uma caixa de presente com tampa removível à parte', sub: 'somente a parte de baixo da caixa' },
      { o: 'uma calha retangular aberta no topo', sub: 'sem a face superior' },
    ]);
    const draft: Draft = {
      modelId: 'pc-caixa-sem-tampa',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Para montar ${obj.o} com ${a} cm de comprimento, ${b} cm de largura e ${c} cm de altura será preciso recortar ${obj.sub}. Qual é a área total de material necessária?`,
      figure: {
        kind: 'solid',
        solid: 'prisma-retangular',
        dims: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` },
        note: 'A face superior não é feita de material.',
      },
      answer: num(ok, 'cm²', 0),
      distractors: [
        { value: num(2 * (a * b + a * c + b * c), 'cm²', 0), why: 'Calculou a área total da caixa fechada, incluindo a tampa.' },
        { value: num(a * b + a * c + b * c, 'cm²', 0), why: 'Contou apenas um par de faces laterais.' },
        { value: num(2 * c * (a + b), 'cm²', 0), why: 'Esqueceu a base, somando somente as paredes.' },
        { value: num(a * b * c, 'cm³', 0), why: 'Calculou o volume em vez da área.' },
      ],
      solution: solution({
        formulaName: 'Área de um prisma sem uma das faces',
        formulaTex: 'A = ab + 2ac + 2bc',
        concept:
          'A planificação de uma caixa aberta tem 1 base e 4 paredes. Retirando a tampa da fórmula da área total $2(ab + ac + bc)$, sobra $ab + 2ac + 2bc$.',
        substitutionTex: `A = ${a} \\cdot ${b} + 2 \\cdot ${a} \\cdot ${c} + 2 \\cdot ${b} \\cdot ${c}`,
        steps: [
          `Base: $${a} \\cdot ${b} = ${a * b}\\ \\text{cm}^2$.`,
          `Frentes e fundos: $2 \\cdot ${a} \\cdot ${c} = ${2 * a * c}\\ \\text{cm}^2$.`,
          `Laterais: $2 \\cdot ${b} \\cdot ${c} = ${2 * b * c}\\ \\text{cm}^2$.`,
          `Total: $${a * b} + ${2 * a * c} + ${2 * b * c} = ${ok}\\ \\text{cm}^2$.`,
        ],
        resultTex: `A = ${ok}\\ \\text{cm}^2`,
        pitfalls: ['Aplicar a área total sem retirar a face que não existe.', 'Esquecer que cada face aparece duas vezes.'],
        tip: 'Conte as faces uma por uma quando o sólido tem parte aberta: base + 4 paredes.',
      }),
      sig: `${a}|${b}|${c}|${obj.o}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   12. Pintura com custo
   ========================================================================= */
const pintura: Gen = {
  id: 'pc-pintura-custo',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const a = rng.int(6, 12);
    const b = rng.int(4, 9);
    const c = rng.pick([2.5, 3, 3.5, 4]);
    const desc = rng.pick([8, 10, 12, 14]);
    const price = rng.pick([16, 18, 20, 24, 25, 30]);
    const walls = round(2 * (a + b) * c, 2);
    const ceiling = a * b;
    const gross = round(walls + ceiling, 2);
    const net = round(gross - desc, 2);
    const cost = round(net * price, 2);
    const draft: Draft = {
      modelId: 'pc-pintura-custo',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Uma sala retangular mede ${a} m de comprimento, ${b} m de largura e ${fmt(c, 1)} m de altura. Será necessária uma demão de tinta nas quatro paredes e no teto, descontando ${desc} $\\text{m}^2$ ocupados por portas e janelas. Se cada metro quadrado pintado custa R$ ${fmt(price, 0)}, qual é o custo total da pintura?`,
      figure: {
        kind: 'solid',
        solid: 'prisma-retangular',
        dims: { a: `${a} m`, b: `${b} m`, c: `${fmt(c, 1)} m` },
        note: `Paredes + teto, com ${desc} m² de vãos descontados.`,
      },
      answer: moneyV(cost),
      distractors: [
        { value: moneyV(round(gross * price, 2)), why: 'Esqueceu de descontar as portas e janelas antes de multiplicar pelo preço.' },
        { value: moneyV(round((walls - desc) * price, 2)), why: 'Deixou o teto fora do cálculo da área a pintar.' },
        { value: moneyV(round((walls + 2 * ceiling - desc) * price, 2)), why: 'Incluiu o piso, pintando uma área a mais.' },
        { value: moneyV(round(a * b * c * price, 2)), why: 'Confundiu o volume da sala com a área das superfícies.' },
      ],
      solution: solution({
        formulaName: 'Área total de um prisma com faces selecionadas',
        formulaTex: 'A = 2(a + b)c + ab - \\text{vãos}',
        concept:
          'O problema tem três etapas: calcular a área das paredes, somar a área do teto, descontar portas e janelas e só então multiplicar pelo preço por metro quadrado.',
        substitutionTex: `A = 2(${a} + ${b}) \\cdot ${fmt(c, 1)} + ${a} \\cdot ${b} - ${desc}`,
        steps: [
          `Paredes: $2(${a} + ${b}) \\cdot ${fmt(c, 1)} = 2 \\cdot ${a + b} \\cdot ${fmt(c, 1)} = ${fmt(walls, 2)}\\ \\text{m}^2$.`,
          `Teto: $${a} \\cdot ${b} = ${ceiling}\\ \\text{m}^2$.`,
          `Área com vãos: $${fmt(walls, 2)} + ${ceiling} - ${desc} = ${fmt(net, 2)}\\ \\text{m}^2$.`,
          `Custo: ${fmt(net, 2)} × R$ ${fmt(price, 0)} = R$ ${fmt(cost, 2)}.`,
        ],
        resultTex: `\\text{custo} = \\text{R\\$} ${fmt(cost, 2)}`,
        pitfalls: ['Esquecer o teto.', 'Não descontar portas e janelas.', 'Converter mal o preço por metro quadrado.'],
        tip: 'Em problemas de custo, resolva primeiro toda a geometria e deixe a multiplicação pelo preço para o final.',
      }),
      sig: `${a}|${b}|${c}|${desc}|${price}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   13. Fundição / transformação de sólidos
   ========================================================================= */
const fusao: Gen = {
  id: 'pc-fusao',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const r = rng.int(2, 5);
    const h = rng.int(3, 10);
    const vSmall = r * r * h;
    let R = 2 * r;
    let H = h;
    let n = 4;
    for (let attempt = 0; attempt < 240; attempt++) {
      const rTry = rng.int(r + 1, 15);
      const hTry = rng.int(6, 48);
      const ratio = (rTry * rTry * hTry) / vSmall;
      if (Number.isInteger(ratio) && ratio >= 5 && ratio <= 40) {
        R = rTry;
        H = hTry;
        n = ratio;
        break;
      }
    }
    const draft: Draft = {
      modelId: 'pc-fusao',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Uma fundição possui um lingote cilíndrico de raio ${R} cm e altura ${H} cm. O metal será totalmente derretido para produzir peças cilíndricas menores, de raio ${r} cm e altura ${h} cm. Desprezando qualquer perda de material, quantas peças poderão ser produzidas?`,
      figure: {
        kind: 'solid',
        solid: 'cilindro',
        dims: { r: `${R} cm`, h: `${H} cm` },
        note: `Cada peça tem raio ${r} cm e altura ${h} cm.`,
      },
      answer: num(n, 'peças', 0),
      distractors: [
        { value: num(round(n / 4, 1), 'peças', n / 4 === Math.round(n / 4) ? 0 : 1), why: 'Usou o diâmetro no lugar do raio nas peças pequenas, quadruplicando o volume de cada uma.' },
        { value: num(2 * n, 'peças', 0), why: 'Esqueceu de elevar o raio ao quadrado em um dos cilindros.' },
        { value: num(round(H / h, 1), 'peças', 1), why: 'Comparou apenas as alturas, ignorando a diferença dos raios.' },
        { value: num(Math.round((R / r) * n), 'peças', 0), why: 'Usou a razão dos raios em vez da razão dos volumes.' },
      ],
      solution: solution({
        formulaName: 'Conservação do volume',
        formulaTex: 'n = \\frac{\\pi R^2 H}{\\pi r^2 h}',
        concept:
          'Derreter e reformar um sólido não muda a quantidade de material. Basta dividir o volume do lingote pelo volume de cada peça, porque o $\\pi$ aparece nos dois lados e se cancela.',
        substitutionTex: `n = \\frac{\\pi \\cdot ${R}^2 \\cdot ${H}}{\\pi \\cdot ${r}^2 \\cdot ${h}}`,
        steps: [
          `Lingote: $V = \\pi \\cdot ${R}^2 \\cdot ${H} = ${R * R * H}\\pi\\ \\text{cm}^3$.`,
          `Peça: $v = \\pi \\cdot ${r}^2 \\cdot ${h} = ${vSmall}\\pi\\ \\text{cm}^3$.`,
          `Cancelando $\\pi$: $n = \\frac{${R * R * H}}{${vSmall}} = ${n}$.`,
        ],
        resultTex: `n = ${n}\\ \\text{peças}`,
        pitfalls: ['Não cancelar o π e arredondar cedo demais.', 'Confundir raio com diâmetro em um dos cilindros.'],
        tip: 'Quando dois sólidos têm o mesmo material, iguale os volumes. Isso transforma o problema em uma divisão simples.',
      }),
      sig: `${R}|${H}|${r}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   14. Variação de dimensões
   ========================================================================= */
const variacao: Gen = {
  id: 'pc-variacao-volume',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const v0 = rng.pick([60, 80, 100, 120, 150, 200]);
    const cases = [
      { text: 'o raio da base dobra e a altura é reduzida à metade', f: 2, err: 'esquecer que o raio está ao quadrado (fator 1 × 1/2)', e: 0.5 },
      { text: 'o raio da base dobra, mantendo a altura', f: 4, err: 'achar que o volume apenas dobra', e: 2 },
      { text: 'todas as dimensões dobram', f: 8, err: 'aplicar o fator 2 uma única vez', e: 2 },
      { text: 'o raio é reduzido à metade e a altura dobra', f: 0.5, err: 'não elevar o raio ao quadrado', e: 1 },
      { text: 'a altura triplica e o raio duplica', f: 12, err: 'somar as variações em vez de multiplicar', e: 5 },
    ];
    const c = rng.pick(cases);
    const result = round(v0 * c.f, 1);
    const wrong = round(v0 * c.e, 1);
    const draft: Draft = {
      modelId: 'pc-variacao-volume',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Um cilindro tem volume de ${v0} $\\text{cm}^3$. Se ${c.text}, qual passa a ser o volume desse cilindro?`,
      answer: num(result, 'cm³', 1),
      distractors: [
        { value: num(wrong, 'cm³', 1), why: `Erro típico: ${c.err}.` },
        { value: num(round(v0 * c.f ** 2, 1), 'cm³', 1), why: 'Elevou o fator de variação ao quadrado por engano.' },
        { value: num(round(v0 * c.f / 2, 1), 'cm³', 1), why: 'Dividiu o resultado final por 2 sem motivo.' },
        { value: num(v0, 'cm³', 0), why: 'Supôs que as mudanças se cancelam.' },
      ],
      solution: solution({
        formulaName: 'Variação do volume do cilindro',
        formulaTex: 'V\' = \\pi (k r)^2 (m h) = k^2 m \\cdot V',
        concept:
          'O raio aparece ao quadrado, então uma mudança no raio pesa duas vezes no volume. A altura aparece só uma vez.',
        substitutionTex: `\\text{fator} = ${c.f}`,
        steps: [
          `Escreva o volume novo em função do antigo: $V' = ${c.f} \\cdot V$.`,
          `$V' = ${c.f} \\cdot ${v0} = ${fmt(result, 1)}\\ \\text{cm}^3$.`,
        ],
        resultTex: `V' = ${fmt(result, 1)}\\ \\text{cm}^3`,
        pitfalls: ['Esquecer o quadrado do raio.', 'Somar variações em vez de multiplicá-las.'],
        tip: 'Teste com números concretos: se $r=1$, $h=1$ e $\\pi=1$, fica fácil ver o fator de mudança.',
      }),
      sig: `${v0}|${c.text}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   15. Massa a partir da densidade
   ========================================================================= */
const massa: Gen = {
  id: 'pc-massa-densidade',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const a = rng.int(4, 12);
    const b = rng.int(3, 9);
    const c = rng.int(2, 8);
    const V = a * b * c;
    const mat = rng.pick([
      { name: 'granito', d: 2.7, unit: 'kg/dm³' },
      { name: 'concreto armado', d: 2.5, unit: 'kg/dm³' },
      { name: 'madeira de lei', d: 0.8, unit: 'kg/dm³' },
      { name: 'latão', d: 8.4, unit: 'kg/dm³' },
      { name: 'mármore', d: 2.6, unit: 'kg/dm³' },
    ]);
    const mass = round(V * mat.d, 2);
    const draft: Draft = {
      modelId: 'pc-massa-densidade',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Um bloco de ${mat.name} tem forma de prisma retangular com ${a} dm de comprimento, ${b} dm de largura e ${c} dm de altura. Sabendo que a densidade desse material é ${fmt(mat.d, 1)} ${mat.unit}, qual é a massa do bloco?`,
      figure: {
        kind: 'solid',
        solid: 'prisma-retangular',
        dims: { a: `${a} dm`, b: `${b} dm`, c: `${c} dm` },
        note: `Densidade do ${mat.name}: ${fmt(mat.d, 1)} kg/dm³`,
      },
      answer: num(mass, 'kg', 2),
      distractors: [
        { value: num(V, 'kg', 0), why: 'Parou no volume e esqueceu de multiplicar pela densidade.' },
        { value: num(round(a * b * mat.d, 2), 'kg', 2), why: 'Esqueceu a altura do bloco.' },
        { value: num(round(mass / 10, 2), 'kg', 2), why: 'Moveu a vírgula decimal ao converter a densidade.' },
        { value: num(round(mass * mat.d, 2), 'kg', 2), why: 'Multiplicou pela densidade duas vezes.' },
      ],
      solution: solution({
        formulaName: 'Massa a partir da densidade',
        formulaTex: 'm = d \\cdot V',
        concept:
          'Densidade é a massa contida em cada unidade de volume. Multiplicando a densidade pelo volume do corpo obtemos a massa total.',
        substitutionTex: `m = ${fmt(mat.d, 1)} \\cdot (${a} \\cdot ${b} \\cdot ${c})`,
        steps: [
          `Volume: $V = ${a} \\cdot ${b} \\cdot ${c} = ${V}\\ \\text{dm}^3$.`,
          `Massa: $m = ${fmt(mat.d, 1)} \\cdot ${V} = ${fmt(mass, 2)}\\ \\text{kg}$.`,
        ],
        resultTex: `m = ${fmt(mass, 2)}\\ \\text{kg}`,
        pitfalls: ['Não perceber que $1\\ \\text{dm}^3$ já combina com $\\text{kg}/\\text{dm}^3$.', 'Somar a densidade em vez de multiplicar.'],
        tip: 'Analise as unidades: se a densidade está em kg/dm³, o volume deve estar em dm³.',
      }),
      sig: `${a}|${b}|${c}|${mat.name}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   16. Nível da água
   ========================================================================= */
const nivelAgua: Gen = {
  id: 'pc-nivel-agua',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const a = rng.pick([10, 20, 25, 30, 40]);
    const b = rng.pick([5, 10, 20]);
    const base = a * b;
    const c = rng.pick([10, 20]);
    const rise = (c * c * c) / base;
    if (!Number.isInteger(rise)) {
      // recalcula com cubo compatível
      const c2 = base === 100 ? 10 : 20;
      const rise2 = (c2 * c2 * c2) / base;
      return build(rng, a, b, c2, rise2);
    }
    return build(rng, a, b, c, rise);
  },
};

function build(rng: Rng, a: number, b: number, c: number, rise: number): Question {
  const level = rng.int(6, Math.max(7, 40 - Math.round(rise)));
  const novo = level + rise;
  const draft: Draft = {
    modelId: 'pc-nivel-agua',
    topic: TOPIC,
    difficulty: 'dificil',
    statement: `Um aquário com formato de prisma retangular tem base com ${a} cm de comprimento e ${b} cm de largura, e água até ${level} cm de altura. Um cubo de metal com ${c} cm de aresta é totalmente mergulhado na água, sem transbordar. Qual passa a ser a altura da água no aquário?`,
    figure: {
      kind: 'solid',
      solid: 'prisma-retangular',
      dims: { a: `${a} cm`, b: `${b} cm`, c: `${level} cm` },
      note: `Cubo submerso com aresta de ${c} cm.`,
    },
    answer: num(novo, 'cm', 1),
    distractors: [
      { value: num(round(level + c, 1), 'cm', 1), why: 'Somou a aresta do cubo ao nível da água em vez de calcular a subida.' },
      { value: num(round(c ** 3 / (a + b), 1), 'cm', 1), why: 'Dividiu o volume do cubo pela soma das dimensões da base.' },
      { value: num(round(novo - rise * 2, 1), 'cm', 1), why: 'Subtraiu a subida da água em vez de somar.' },
      { value: num(round(c ** 3, 1), 'cm', 1), why: 'Apresentou o volume do cubo como se fosse a nova altura.' },
    ],
    solution: solution({
      formulaName: 'Volume deslocado e altura da água',
      formulaTex: '\\Delta h = \\frac{V_{cubo}}{A_{base}}',
      concept:
        'O cubo empurra para cima um volume de água igual ao seu próprio volume. Como a base do aquário é constante, a altura aumenta de uma quantidade que é o volume dividido pela área da base.',
      substitutionTex: `\\Delta h = \\frac{${c}^3}{${a} \\cdot ${b}} = \\frac{${c ** 3}}{${a * b}}`,
      steps: [
        `Volume do cubo: $V = ${c}^3 = ${c ** 3}\\ \\text{cm}^3$.`,
        `Área da base do aquário: $A_b = ${a} \\cdot ${b} = ${a * b}\\ \\text{cm}^2$.`,
        `Subida: $\\Delta h = ${c ** 3} \\div ${a * b} = ${fmt(rise, 1)}$ cm.`,
        `Novo nível: $${level} + ${fmt(rise, 1)} = ${fmt(novo, 1)}$ cm.`,
      ],
      resultTex: `h = ${fmt(novo, 1)}\\ \\text{cm}`,
      pitfalls: ['Somar a aresta do cubo diretamente.', 'Esquecer de dividir pelo produto das dimensões.'],
      tip: 'Deslocamento de volume sempre pede dividir volume por área da base do recipiente.',
    }),
    sig: `nivel-${a}|${b}|${c}|${level}`,
  };
  return finalize(rng, draft);
}

export const prismsCylindersGens: Gen[] = [
  volumePrisma,
  volumeCilindro,
  identificacao,
  areaLateralCilindro,
  areaTotalCilindro,
  capacidade,
  dimensaoFaltante,
  planificacao,
  prismaBaseSpecial,
  razao,
  caixaSemTampa,
  pintura,
  fusao,
  variacao,
  massa,
  nivelAgua,
];
