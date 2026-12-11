import { fmt, round } from '../../lib/utils';
import { PI_NOTE, choosePiStyle, finalize, moneyV, num, piValue, texUnit, textV, type Draft } from '../core';
import { NAMES, solution, type Gen } from './common';

const TOPIC = 'troncos' as const;

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Coeficiente do volume do tronco de cone: h(R² + Rr + r²)/3. */
const frustumConeCoeff = (R: number, r: number, h: number) => (h * (R * R + R * r + r * r)) / 3;

/** Ternos (R - r, h, g) que formam triângulo retângulo: geratriz coerente. */
const SLANT: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [4, 3, 5],
  [8, 6, 10],
  [12, 5, 13],
];

/* =========================================================================
   1. Volume do tronco de cone
   ========================================================================= */
const CONE_OBJECTS = [
  { o: 'um balde de obras', u: 'cm' },
  { o: 'uma cúpula de luminária', u: 'cm' },
  { o: 'um copo de parede inclinada', u: 'cm' },
  { o: 'uma lata de creme com base menor que a boca', u: 'cm' },
  { o: 'um reservatório cônico truncado', u: 'm' },
];

const volumeTroncoCone: Gen = {
  id: 'tc-volume-tronco-cone',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick(CONE_OBJECTS);
    const R = 3 * rng.int(2, 5);
    const r = 3 * rng.int(1, R / 3 - 1);
    const h = rng.int(4, 21);
    const k = frustumConeCoeff(R, r, h);
    const style = choosePiStyle(rng, k);
    const u = `${ctx.u}³`;
    const draft: Draft = {
      modelId: 'tc-volume-tronco-cone',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${cap(ctx.o)} tem o formato de um tronco de cone reto, com raio da base maior medindo ${R} ${ctx.u}, raio da base menor medindo ${r} ${ctx.u} e altura de ${h} ${ctx.u}. ${PI_NOTE[style]} Qual é o volume desse sólido?`,
      figure: {
        kind: 'solid',
        solid: 'tronco-cone',
        dims: { R: `${R} ${ctx.u}`, r: `${r} ${ctx.u}`, h: `${h} ${ctx.u}` },
        note: 'Base maior embaixo e base menor em cima.',
      },
      answer: piValue(style, k, u),
      distractors: [
        { value: piValue(style, (h * (R * R + r * r)) / 3, u), why: 'Esqueceu o termo $Rr$ da fórmula, somando apenas os quadrados dos raios.' },
        { value: piValue(style, (h * (R + r) ** 2) / 3, u), why: 'Somou os raios e elevou ao quadrado: $(R+r)^2 \\neq R^2 + Rr + r^2$.' },
        { value: piValue(style, 3 * k, u), why: 'Esqueceu de dividir por 3.' },
        { value: piValue(style, h * R * r, u), why: 'Multiplicou os dois raios pela altura, tratando o sólido como um cilindro.' },
      ],
      solution: solution({
        formulaName: 'Volume do tronco de cone',
        formulaTex: 'V = \\frac{\\pi h}{3}\\,(R^2 + Rr + r^2)',
        concept:
          'O tronco de cone é a parte de um cone que sobra depois de um corte paralelo à base. A fórmula combina os dois raios: cada um ao quadrado e o produto entre eles.',
        substitutionTex: `V = \\frac{\\pi \\cdot ${h}}{3}\\left(${R}^2 + ${R} \\cdot ${r} + ${r}^2\\right)`,
        steps: [
          `$R^2 = ${R * R}$, $Rr = ${R * r}$ e $r^2 = ${r * r}$.`,
          `Soma: ${R * R} + ${R * r} + ${r * r} = ${R * R + R * r + r * r}.`,
          `Multiplicando pela altura e dividindo por 3: $\\frac{${h} \\cdot ${R * R + R * r + r * r}}{3} = ${fmt(k, 0)}$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $V = ${fmt(k, 0)} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}$.`
            : `Mantendo $\\pi$: $V = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}$.`,
        ],
        resultTex:
          style === 'approx' ? `V = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}` : `V = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}`,
        pitfalls: ['Esquecer o termo do meio, $Rr$.', 'Dividir por 2 em vez de 3.'],
        tip: 'Decore o trinômio $R^2 + Rr + r^2$. Se os dois raios forem iguais, a fórmula se reduz ao volume do cilindro.',
      }),
      sig: `vcone-${ctx.o}|${R}|${r}|${h}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   2. Elementos do tronco
   ========================================================================= */
const elementos: Gen = {
  id: 'tc-elementos',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const variant = rng.int(0, 2);
    if (variant === 0) {
      const n = rng.pick([4, 6, 8]);
      const names: Record<number, string> = { 4: 'quadrada', 6: 'hexagonal', 8: 'octogonal' };
      const draft: Draft = {
        modelId: 'tc-elementos',
        topic: TOPIC,
        difficulty: 'facil',
        statement: `Um tronco de pirâmide tem base ${names[n]} regular. Sobre esse sólido, é correto afirmar que ele:`,
        answer: textV(`tem ${n + 2} faces: duas bases paralelas semelhantes e ${n} faces laterais em forma de trapézio`),
        distractors: [
          { value: textV(`tem ${n + 1} faces: uma única base e ${n} faces triangulares`), why: 'Essa é a descrição da pirâmide inteira, não do tronco.' },
          { value: textV(`tem ${n + 2} faces retangulares e duas bases circulares`), why: 'Faces retangulares e bases circulares descrevem o cilindro.' },
          { value: textV(`tem ${n} faces triangulares que se encontram em um ápice`), why: 'O tronco não tem ápice: a parte de cima foi cortada.' },
          { value: textV(`tem duas bases paralelas e congruentes`), why: 'As bases do tronco são semelhantes, mas de tamanhos diferentes.' },
        ],
        solution: solution({
          formulaName: 'Elementos do tronco de pirâmide',
          formulaTex: 'F = n + 2, \\quad A = 3n, \\quad V = 2n',
          concept:
            'O tronco nasce de um corte paralelo à base de uma pirâmide. Sobram duas bases paralelas semelhantes e faces laterais que são trapézios.',
          substitutionTex: `n = ${n}`,
          steps: ['Duas bases: 2 faces.', `${n} faces laterais em forma de trapézio.`, `Total: $2 + ${n} = ${n + 2}$ faces.`],
          resultTex: `F = ${n + 2}`,
          pitfalls: ['Confundir tronco com prisma.', 'Achar que as faces laterais são triângulos.'],
          tip: 'Trapézios nas laterais são a assinatura do tronco de pirâmide; triângulos indicam pirâmide.',
        }),
        sig: `elem-${n}`,
      };
      return finalize(rng, draft);
    }
    if (variant === 1) {
      const draft: Draft = {
        modelId: 'tc-elementos',
        topic: TOPIC,
        difficulty: 'facil',
        statement:
          'Um cone reto é cortado por um plano paralelo à sua base e a parte de cima é retirada. Como se chama o sólido que resta e o que se pode afirmar sobre as suas bases?',
        answer: textV('tronco de cone, com duas bases circulares paralelas e de raios diferentes'),
        distractors: [
          { value: textV('cilindro, com duas bases circulares paralelas e congruentes'), why: 'No cilindro os raios são iguais; o corte paralelo reduz o raio da face superior.' },
          { value: textV('cone menor, com uma única base'), why: 'O cone menor é a parte retirada, não o sólido que fica.' },
          { value: textV('tronco de cone, com duas bases congruentes'), why: 'As bases têm raios diferentes, pois o cone vai afinando.' },
          { value: textV('prisma de base circular'), why: 'Prismas têm polígonos como bases e faces laterais planas.' },
        ],
        solution: solution({
          formulaName: 'Formação do tronco de cone',
          formulaTex: '\\text{cone} - \\text{cone menor} = \\text{tronco}',
          concept:
            'O corte paralelo à base gera um cone menor semelhante ao original. Retirando-o, fica o tronco, com duas bases circulares paralelas de raios distintos.',
          substitutionTex: '\\text{plano} \\parallel \\text{base}',
          steps: [
            'O plano paralelo à base produz uma secção circular.',
            'Essa secção tem raio menor que o da base, logo as bases não são congruentes.',
            'O sólido restante é o tronco de cone.',
          ],
          resultTex: '\\text{tronco de cone}',
          pitfalls: ['Confundir com o cilindro.', 'Esquecer que as bases são paralelas.'],
          tip: 'Corte paralelo à base sempre gera sólidos semelhantes: essa é a chave de todos os problemas de tronco.',
        }),
        sig: 'elem-desc',
      };
      return finalize(rng, draft);
    }
    const R = rng.int(6, 14);
    const r = rng.int(2, R - 2);
    const draft: Draft = {
      modelId: 'tc-elementos',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Um tronco de cone tem raio da base maior de ${R} cm e raio da base menor de ${r} cm. Qual é a diferença entre os diâmetros das duas bases?`,
      figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: `${R} cm`, r: `${r} cm` } },
      answer: num(2 * (R - r), 'cm', 0),
      distractors: [
        { value: num(R - r, 'cm', 0), why: 'Comparou os raios e esqueceu que o diâmetro vale o dobro.' },
        { value: num(2 * (R + r), 'cm', 0), why: 'Somou os raios em vez de subtrair.' },
        { value: num(R + r, 'cm', 0), why: 'Usou a soma dos raios como se fosse a diferença.' },
        { value: num(4 * (R - r), 'cm', 0), why: 'Multiplicou por 4, confundindo comprimento com área.' },
      ],
      solution: solution({
        formulaName: 'Diâmetro e raio',
        formulaTex: 'D = 2R, \\quad d = 2r',
        concept: 'Diâmetro é sempre o dobro do raio, então a diferença entre diâmetros é o dobro da diferença entre raios.',
        substitutionTex: `D - d = 2 \\cdot ${R} - 2 \\cdot ${r}`,
        steps: [
          `Diâmetro maior: $2 \\cdot ${R} = ${2 * R}$ cm.`,
          `Diâmetro menor: $2 \\cdot ${r} = ${2 * r}$ cm.`,
          `Diferença: ${2 * R} − ${2 * r} = ${2 * (R - r)} cm.`,
        ],
        resultTex: `${2 * (R - r)}\\ \\text{cm}`,
        pitfalls: ['Esquecer o fator 2 do diâmetro.'],
        tip: 'Quando o enunciado fala em diâmetro, escreva o raio ao lado: isso evita a maior parte dos erros.',
      }),
      sig: `elem-diff-${R}|${r}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   3. Área lateral do tronco de cone
   ========================================================================= */
const areaLateral: Gen = {
  id: 'tc-area-lateral',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const [diff, h, g] = rng.pick(SLANT);
    const r = 3 * rng.int(1, 3);
    const R = r + diff;
    const k = (R + r) * g;
    const style = choosePiStyle(rng, k);
    const obj = rng.pick([
      'Um balde sem tampa',
      'Uma cúpula de luminária',
      'Um vaso de flores cônico',
      'Uma lixeira',
    ]);
    const draft: Draft = {
      modelId: 'tc-area-lateral',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj)} tem a forma de um tronco de cone reto com raio da base maior de ${R} cm, raio da base menor de ${r} cm e geratriz de ${g} cm (a altura do sólido é ${h} cm). ${PI_NOTE[style]} Qual é a área lateral desse sólido?`,
      figure: {
        kind: 'solid',
        solid: 'tronco-cone',
        dims: { R: `${R} cm`, r: `${r} cm`, g: `${g} cm`, h: `${h} cm` },
        note: 'A geratriz é a lateral inclinada; a altura é vertical.',
      },
      answer: piValue(style, k, 'cm²'),
      distractors: [
        { value: piValue(style, (R + r) * h, 'cm²'), why: 'Usou a altura no lugar da geratriz.' },
        { value: piValue(style, (R - r) * g, 'cm²'), why: 'Subtraiu os raios em vez de somar.' },
        { value: piValue(style, 2 * (R + r) * g, 'cm²'), why: 'Aplicou o fator 2 da área lateral do cilindro.' },
        { value: piValue(style, k + R * R + r * r, 'cm²'), why: 'Somou as duas bases, obtendo a área total.' },
      ],
      solution: solution({
        formulaName: 'Área lateral do tronco de cone',
        formulaTex: 'A_l = \\pi (R + r) g',
        concept:
          'A superfície lateral do tronco planifica-se em parte de um anel circular. O resultado é $\\pi$ multiplicado pela soma dos raios e pela geratriz.',
        substitutionTex: `A_l = \\pi (${R} + ${r}) \\cdot ${g}`,
        steps: [
          `Soma dos raios: $R + r = ${R} + ${r} = ${R + r}$.`,
          `Produto pela geratriz: ${R + r} × ${g} = ${k}.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $A_l = ${k} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2$.`
            : `Mantendo $\\pi$: $A_l = ${k}\\pi\\ \\text{cm}^2$.`,
        ],
        resultTex:
          style === 'approx' ? `A_l = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2` : `A_l = ${k}\\pi\\ \\text{cm}^2`,
        pitfalls: ['Usar a altura em vez da geratriz.', 'Subtrair os raios.'],
        tip: 'Confira sempre qual medida o enunciado deu: para área lateral do tronco é preciso a geratriz.',
      }),
      sig: `alat-${R}|${r}|${g}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   4. Volume do tronco de pirâmide
   ========================================================================= */
const PIR_OBJECTS = [
  'um bloco de pedra ornamental',
  'a base de um pilar de concreto',
  'um vaso de boca quadrada',
  'um apoio de madeira para porta',
];

const volumeTroncoPiramide: Gen = {
  id: 'tc-volume-tronco-piramide',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const L = 3 * rng.int(2, 6);
    const l = 3 * rng.int(1, L / 3 - 1);
    const h = rng.int(4, 15);
    const B = L * L;
    const b = l * l;
    const V = (h * (B + b + L * l)) / 3;
    const obj = rng.pick(PIR_OBJECTS);
    const draft: Draft = {
      modelId: 'tc-volume-tronco-piramide',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj)} tem a forma de um tronco de pirâmide de bases quadradas paralelas, com aresta da base maior medindo ${L} cm, aresta da base menor medindo ${l} cm e altura de ${h} cm. Qual é o volume desse sólido?`,
      figure: {
        kind: 'solid',
        solid: 'tronco-piramide',
        dims: { A: `${L} cm`, a: `${l} cm`, h: `${h} cm` },
        note: 'Bases quadradas paralelas.',
      },
      answer: num(V, 'cm³', 0),
      distractors: [
        { value: num((h * (B + b)) / 3, 'cm³', 0), why: 'Esqueceu o termo $\\sqrt{Bb}$ da fórmula.' },
        { value: num((h * (L + l) ** 2) / 3, 'cm³', 0), why: 'Somou as arestas e elevou ao quadrado.' },
        { value: num(h * (B + b + L * l), 'cm³', 0), why: 'Esqueceu de dividir por 3.' },
        { value: num(round((B + b + L * l) / 3, 1), 'cm³', 1), why: 'Esqueceu de multiplicar pela altura.' },
      ],
      solution: solution({
        formulaName: 'Volume do tronco de pirâmide',
        formulaTex: 'V = \\frac{h}{3}\\left(B + b + \\sqrt{B \\cdot b}\\right)',
        concept:
          'A fórmula usa as áreas das duas bases e a média geométrica entre elas, $\\sqrt{Bb}$. Com bases quadradas, $\\sqrt{Bb} = L \\cdot l$.',
        substitutionTex: `V = \\frac{${h}}{3}\\left(${B} + ${b} + \\sqrt{${B} \\cdot ${b}}\\right)`,
        steps: [
          `$B = ${L}^2 = ${B}$ e $b = ${l}^2 = ${b}$.`,
          `$\\sqrt{Bb} = ${L} \\cdot ${l} = ${L * l}$.`,
          `Soma: ${B} + ${b} + ${L * l} = ${B + b + L * l}.`,
          `Volume: $V = \\frac{${h} \\cdot ${B + b + L * l}}{3} = ${fmt(V, 0)}\\ \\text{cm}^3$.`,
        ],
        resultTex: `V = ${fmt(V, 0)}\\ \\text{cm}^3`,
        pitfalls: ['Esquecer a média geométrica.', 'Usar as arestas no lugar das áreas.'],
        tip: 'Calcule $B$, $b$ e $\\sqrt{Bb}$ separadamente antes de montar a fórmula.',
      }),
      sig: `vpir-${L}|${l}|${h}|${obj}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   5. Semelhança: corte paralelo
   ========================================================================= */
const corteSemelhante: Gen = {
  id: 'tc-corte-semelhante',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    if (rng.chance(0.5)) {
      const V = 8 * rng.int(12, 60);
      const small = V / 8;
      const rest = V - small;
      const solid = rng.pick(['cone', 'pirâmide']);
      const draft: Draft = {
        modelId: 'tc-corte-semelhante',
        topic: TOPIC,
        difficulty: 'intermediario',
        statement: `Um ${solid} tem volume de ${V} $\\text{cm}^3$ e será cortado por um plano paralelo à base, exatamente na metade da sua altura. Qual é o volume do tronco que resta após a retirada da parte de cima?`,
        figure: {
          kind: 'solid',
          solid: solid === 'cone' ? 'tronco-cone' : 'tronco-piramide',
          dims: { h: 'H/2', r: 'R/2' },
          note: 'Corte na metade da altura: o sólido de cima tem razão de semelhança $1/2$.',
        },
        answer: num(rest, 'cm³', 0),
        distractors: [
          { value: num(V / 2, 'cm³', 0), why: 'Supôs que cortar na metade da altura divide o volume pela metade.' },
          { value: num(small, 'cm³', 0), why: 'Apresentou o volume da parte retirada, e não o do tronco.' },
          { value: num(V / 4, 'cm³', 0), why: 'Elevou a razão só ao quadrado, tratando como área.' },
          { value: num(round((3 * V) / 4, 0), 'cm³', 0), why: 'Usou a razão de área $3/4$ na diferença.' },
        ],
        solution: solution({
          formulaName: 'Razão de volumes no corte paralelo',
          formulaTex: '\\frac{V_{menor}}{V_{maior}} = k^3 = \\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8}',
          concept:
            'O sólido de cima é semelhante ao original com razão $1/2$. Volumes de sólidos semelhantes variam com o cubo da razão, então a parte de cima vale $1/8$ do total e o tronco vale $7/8$.',
          substitutionTex: `V_{tronco} = ${V} - \\left(\\frac{1}{2}\\right)^3 \\cdot ${V}`,
          steps: [
            `Parte retirada: $\\frac{${V}}{8} = ${small}\\ \\text{cm}^3$.`,
            `Tronco: ${V} − ${small} = ${rest} $\\text{cm}^3$.`,
            `Direto: $\\frac{7}{8} \\cdot ${V} = ${rest}$.`,
          ],
          resultTex: `V_{tronco} = ${rest}\\ \\text{cm}^3`,
          pitfalls: ['Dividir o volume pela metade.', 'Usar $k^2$ em vez de $k^3$.'],
          tip: 'Corte na metade da altura deixa $7/8$ do volume no tronco: decore esse resultado.',
        }),
        sig: `corte-${V}|${solid}`,
      };
      return finalize(rng, draft);
    }
    const V = 27 * rng.int(6, 30);
    const small = V / 27;
    const rest = V - small;
    const draft: Draft = {
      modelId: 'tc-corte-semelhante',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Uma pirâmide de volume ${V} $\\text{cm}^3$ é cortada por um plano paralelo à base, a um terço da altura medido a partir do ápice. Qual é o volume do tronco resultante?`,
      figure: {
        kind: 'solid',
        solid: 'tronco-piramide',
        dims: { h: '2H/3', a: 'a/3' },
        note: 'A parte retirada é semelhante à pirâmide com razão $1/3$.',
      },
      answer: num(rest, 'cm³', 0),
      distractors: [
        { value: num(V / 3, 'cm³', 0), why: 'Aplicou a razão linear $1/3$ diretamente ao volume.' },
        { value: num(small, 'cm³', 0), why: 'Calculou o volume da parte retirada.' },
        { value: num(round((2 * V) / 3, 0), 'cm³', 0), why: 'Usou $2/3$ pensando em divisão proporcional.' },
        { value: num(round((8 * V) / 27, 0), 'cm³', 0), why: 'Trocou a razão $1/3$ por $2/3$ ao elevar ao cubo.' },
      ],
      solution: solution({
        formulaName: 'Corte paralelo e razão ao cubo',
        formulaTex: 'V_{menor} = k^3 \\cdot V, \\quad k = \\frac{1}{3}',
        concept: 'A parte retirada é semelhante à pirâmide original com razão $1/3$, então seu volume é $(1/3)^3 = 1/27$ do total.',
        substitutionTex: `V_{menor} = \\left(\\frac{1}{3}\\right)^3 \\cdot ${V} = \\frac{${V}}{27}`,
        steps: [`Parte de cima: ${V} ÷ 27 = ${small} $\\text{cm}^3$.`, `Tronco: ${V} − ${small} = ${rest} $\\text{cm}^3$.`],
        resultTex: `V_{tronco} = ${rest}\\ \\text{cm}^3`,
        pitfalls: ['Confundir a posição do corte (a partir do ápice ou da base).'],
        tip: 'Veja de onde a fração foi medida: do ápice ou da base. Isso define a razão $k$.',
      }),
      sig: `corte27-${V}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   6. Capacidade do balde em litros
   ========================================================================= */
const capacidade: Gen = {
  id: 'tc-capacidade-litros',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const R = 3 * rng.int(2, 4);
    const r = 3 * rng.int(1, R / 3 - 1);
    const h = 3 * rng.int(2, 6);
    const k = frustumConeCoeff(R, r, h);
    const liters = round(k * 3.14, 2);
    const draft: Draft = {
      modelId: 'tc-capacidade-litros',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Um balde em forma de tronco de cone reto tem raio do fundo medindo ${r} dm, raio da boca medindo ${R} dm e altura de ${h} dm. Adote $\\pi = 3{,}14$ e $1\\ \\text{dm}^3 = 1\\ \\text{L}$. Quantos litros de água esse balde comporta quando cheio até a boca?`,
      figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: `${R} dm`, r: `${r} dm`, h: `${h} dm` }, note: 'Medidas internas do balde.' },
      answer: num(liters, 'L', 2),
      distractors: [
        { value: num(round(3.14 * h * R * r, 2), 'L', 2), why: 'Usou uma fórmula de cilindro com o produto dos raios.' },
        { value: num(round(k, 2), 'L', 2), why: 'Esqueceu de multiplicar por $\\pi$.' },
        { value: num(round(liters * 3, 2), 'L', 2), why: 'Esqueceu de dividir por 3.' },
        { value: num(round((3.14 * h * (R * R + r * r)) / 3, 2), 'L', 2), why: 'Esqueceu o termo $Rr$ do trinômio.' },
      ],
      solution: solution({
        formulaName: 'Volume do tronco de cone e capacidade',
        formulaTex: 'V = \\frac{\\pi h}{3}(R^2 + Rr + r^2), \\quad 1\\ \\text{dm}^3 = 1\\ \\text{L}',
        concept: 'Com todas as medidas em decímetros, o volume sai em $\\text{dm}^3$, numericamente igual a litros.',
        substitutionTex: `V = \\frac{3{,}14 \\cdot ${h}}{3}(${R * R} + ${R * r} + ${r * r})`,
        steps: [
          `$R^2 + Rr + r^2 = ${R * R} + ${R * r} + ${r * r} = ${R * R + R * r + r * r}$.`,
          `$\\frac{${h}}{3} \\cdot ${R * R + R * r + r * r} = ${fmt(k, 0)}$.`,
          `Multiplicando por $3{,}14$: ${fmt(k, 0)} × 3,14 = ${fmt(liters, 2)} litros.`,
        ],
        resultTex: `V = ${fmt(liters, 2)}\\ \\text{L}`,
        pitfalls: ['Erro de conversão de unidade.', 'Esquecer um termo do trinômio.'],
        tip: 'Trabalhe em decímetros do começo ao fim: o volume já aparece em litros.',
      }),
      sig: `cap-${R}|${r}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   7. Altura desconhecida
   ========================================================================= */
const alturaFaltante: Gen = {
  id: 'tc-altura-faltante',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const R = 3 * rng.int(2, 4);
    const r = 3 * rng.int(1, R / 3 - 1);
    const h = 3 * rng.int(3, 8);
    const k = frustumConeCoeff(R, r, h);
    const V = round(k * 3.14, 2);
    const draft: Draft = {
      modelId: 'tc-altura-faltante',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Um recipiente em forma de tronco de cone tem volume de ${fmt(V, 2)} $\\text{cm}^3$, raio da base maior de ${R} cm e raio da base menor de ${r} cm. Usando $\\pi = 3{,}14$, qual é a altura desse recipiente?`,
      figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: `${R} cm`, r: `${r} cm`, h: 'h = ?' }, note: `Volume = ${fmt(V, 2)} cm³` },
      answer: num(h, 'cm', 0),
      distractors: [
        { value: num(round(h / 2, 1), 'cm', 1), why: 'Dividiu a altura por 2 ao isolar a incógnita.' },
        { value: num(h * 3, 'cm', 0), why: 'Multiplicou por 3 em vez de dividir.' },
        { value: num(round((3 * V) / (3.14 * (R * R + r * r)), 1), 'cm', 1), why: 'Esqueceu o termo $Rr$ ao montar a equação.' },
        { value: num(h + R - r, 'cm', 0), why: 'Somou a diferença dos raios à altura.' },
      ],
      solution: solution({
        formulaName: 'Isolando a altura do tronco de cone',
        formulaTex: 'h = \\frac{3V}{\\pi (R^2 + Rr + r^2)}',
        concept:
          'A fórmula do volume é uma equação do primeiro grau em $h$. Para achar a altura, multiplica-se o volume por 3 e divide-se por $\\pi$ vezes o trinômio dos raios.',
        substitutionTex: `h = \\frac{3 \\cdot ${fmt(V, 2)}}{3{,}14 \\cdot (${R * R} + ${R * r} + ${r * r})}`,
        steps: [
          `Trinômio: ${R * R} + ${R * r} + ${r * r} = ${R * R + R * r + r * r}.`,
          `Denominador: $3{,}14 \\cdot ${R * R + R * r + r * r} = ${fmt(3.14 * (R * R + R * r + r * r), 2)}$.`,
          `Numerador: $3 \\cdot ${fmt(V, 2)} = ${fmt(3 * V, 2)}$.`,
          `Altura: ${fmt(3 * V, 2)} ÷ ${fmt(3.14 * (R * R + R * r + r * r), 2)} = ${h} cm.`,
        ],
        resultTex: `h = ${h}\\ \\text{cm}`,
        pitfalls: ['Esquecer de multiplicar o volume por 3.', 'Dividir por $\\pi$ duas vezes.'],
        tip: 'Isolar uma letra é fazer as operações inversas na ordem contrária.',
      }),
      sig: `alt-${R}|${r}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   8. Tecido para cúpulas (problema em cadeia)
   ========================================================================= */
const cupulas: Gen = {
  id: 'tc-custo-cupulas',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const [diff, , g] = rng.pick(SLANT);
    const r = 3 * rng.int(1, 3);
    const R = r + diff;
    const one = round(3.14 * (R + r) * g, 2);
    const qty = rng.pick([8, 10, 12, 20, 25]);
    const totalCm2 = round(one * qty, 2);
    const m2 = round(totalCm2 / 10000, 2);
    const extra = round(m2 * 0.1, 2);
    const price = rng.pick([40, 60, 75, 90, 120]);
    const cost = round((m2 + extra) * price, 2);
    const draft: Draft = {
      modelId: 'tc-custo-cupulas',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `A decoração de uma festa usará ${qty} cúpulas em forma de tronco de cone, cada uma com raio da base maior de ${R} cm, raio da base menor de ${r} cm e geratriz de ${g} cm. O tecido custa R$ ${fmt(price, 0)} por metro quadrado e será comprado com 10% de acréscimo para as emendas. Adote $\\pi = 3{,}14$. Quanto será gasto com tecido para forrar a parte lateral de todas as cúpulas?`,
      figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: `${R} cm`, r: `${r} cm`, g: `${g} cm` }, note: `${qty} peças idênticas.` },
      answer: moneyV(cost),
      distractors: [
        { value: moneyV(round(m2 * price, 2)), why: 'Esqueceu os 10% de acréscimo para emendas.' },
        { value: moneyV(round((m2 + extra) * price * qty, 2)), why: 'Multiplicou duas vezes pela quantidade de cúpulas, pois ela já estava considerada na área total.' },
        { value: moneyV(round((totalCm2 / 100) * 1.1 * price, 2)), why: 'Converteu $\\text{cm}^2$ em $\\text{m}^2$ dividindo por 100 em vez de 10.000.' },
        { value: moneyV(round((3.14 * (R + r) * (g + R + r) * qty * 1.1 * price) / 10000, 2)), why: 'Incluiu as duas bases de cada cúpula, usando a área total.' },
      ],
      solution: solution({
        formulaName: 'Área lateral, conversão de unidade e custo',
        formulaTex: 'A_l = \\pi (R + r) g, \\quad 1\\ \\text{m}^2 = 10\\,000\\ \\text{cm}^2',
        concept:
          'Problema em cadeia: área de uma cúpula, área total, conversão de $\\text{cm}^2$ para $\\text{m}^2$, acréscimo de 10% e o preço por metro quadrado.',
        substitutionTex: `A_l = 3{,}14 \\cdot (${R} + ${r}) \\cdot ${g}`,
        steps: [
          `Área de uma cúpula: ${fmt(one, 2)} $\\text{cm}^2$.`,
          `Área de ${qty} cúpulas: ${fmt(one, 2)} × ${qty} = ${fmt(totalCm2, 2)} $\\text{cm}^2$.`,
          `Convertendo: ${fmt(totalCm2, 2)} ÷ 10.000 = ${fmt(m2, 2)} $\\text{m}^2$.`,
          `Acréscimo de 10%: ${fmt(m2, 2)} + ${fmt(extra, 2)} = ${fmt(m2 + extra, 2)} $\\text{m}^2$.`,
          `Custo: ${fmt(m2 + extra, 2)} × R$ ${fmt(price, 0)} = R$ ${fmt(cost, 2)}.`,
        ],
        resultTex: `\\text{custo} = \\text{R\\$}\\ ${fmt(cost, 2)}`,
        pitfalls: ['Converter $\\text{cm}^2$ em $\\text{m}^2$ dividindo por 100.', 'Esquecer o acréscimo de 10%.'],
        tip: 'Área converte ao quadrado: $1\\ \\text{m}^2 = 100 \\cdot 100 = 10\\,000\\ \\text{cm}^2$.',
      }),
      sig: `cup-${R}|${r}|${g}|${qty}|${price}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   9. Bloco de concreto com densidade
   ========================================================================= */
const macico: Gen = {
  id: 'tc-bloco-massa',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const L = 3 * rng.int(2, 4);
    const l = 3 * rng.int(1, L / 3 - 1);
    const h = 3 * rng.int(1, 5);
    const V = (h * (L * L + l * l + L * l)) / 3;
    const density = rng.pick([2.4, 2.5, 2.7]);
    const mass = round(V * density, 2);
    const person = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'tc-bloco-massa',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `${person} projetou um bloco decorativo de concreto em forma de tronco de pirâmide de bases quadradas, com arestas de ${L} dm e ${l} dm e altura de ${h} dm. Se o concreto usado tem densidade de ${fmt(density, 1)} kg por $\\text{dm}^3$, qual é a massa do bloco?`,
      figure: { kind: 'solid', solid: 'tronco-piramide', dims: { A: `${L} dm`, a: `${l} dm`, h: `${h} dm` }, note: `Densidade do concreto: ${fmt(density, 1)} kg/dm³` },
      answer: num(mass, 'kg', 2),
      distractors: [
        { value: num(round(V, 2), 'kg', 2), why: 'Parou no volume e não multiplicou pela densidade.' },
        { value: num(round(((h * (L * L + l * l)) / 3) * density, 2), 'kg', 2), why: 'Esqueceu o termo $\\sqrt{Bb}$ no volume.' },
        { value: num(round((mass / 3) * 1, 2), 'kg', 2), why: 'Dividiu por 3 mais uma vez o resultado.' },
        { value: num(round(V * density * 10, 2), 'kg', 2), why: 'Moveu a vírgula decimal ao usar a densidade.' },
      ],
      solution: solution({
        formulaName: 'Volume do tronco de pirâmide e massa',
        formulaTex: 'V = \\frac{h}{3}(B + b + \\sqrt{Bb}), \\quad m = d \\cdot V',
        concept: 'Duas etapas: o volume do tronco de pirâmide e depois a multiplicação pela densidade.',
        substitutionTex: `V = \\frac{${h}}{3}(${L * L} + ${l * l} + ${L * l})`,
        steps: [
          `$B = ${L * L}$, $b = ${l * l}$ e $\\sqrt{Bb} = ${L * l}$.`,
          `Soma: ${L * L} + ${l * l} + ${L * l} = ${L * L + l * l + L * l}.`,
          `Volume: $V = \\frac{${h} \\cdot ${L * L + l * l + L * l}}{3} = ${fmt(V, 2)}\\ \\text{dm}^3$.`,
          `Massa: ${fmt(V, 2)} × ${fmt(density, 1)} = ${fmt(mass, 2)} kg.`,
        ],
        resultTex: `m = ${fmt(mass, 2)}\\ \\text{kg}`,
        pitfalls: ['Trocar aresta por área da base.', 'Confundir densidade com massa.'],
        tip: 'Escreva $m = d \\cdot V$ antes de qualquer conta para não esquecer a segunda etapa.',
      }),
      sig: `mac-${L}|${l}|${h}|${density}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   10. Terra para vasos (sacos inteiros)
   ========================================================================= */
const vasos: Gen = {
  id: 'tc-vasos-terra',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const R = 2 * rng.int(5, 9);
    const r = 2 * rng.int(2, Math.max(3, R / 2 - 2));
    const h = 2 * rng.int(6, 12);
    const oneCm3 = round((3.14 * h * (R * R + R * r + r * r)) / 3, 2);
    const liters = round(oneCm3 / 1000, 2);
    const qty = rng.pick([3, 4, 5, 6, 8]);
    const total = round(liters * qty, 2);
    const bagPool = [2, 3, 5, 8, 10, 18].filter((b) => total / b >= 1.8);
    const bag = bagPool.length ? rng.pick(bagPool) : 2;
    const bags = Math.ceil(total / bag);
    const name = rng.pick(['vasos de argila', 'cachepôs de concreto', 'recipientes cônicos']);
    const draft: Draft = {
      modelId: 'tc-vasos-terra',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Para o jardim da escola serão comprados ${qty} ${name} em forma de tronco de cone, cada um com raio da boca de ${R} cm, raio do fundo de ${r} cm e altura de ${h} cm. Todos serão preenchidos com substrato vendido em sacos de ${bag} litros. Adote $\\pi = 3{,}14$. Qual é o número mínimo de sacos necessários?`,
      figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: `${R} cm`, r: `${r} cm`, h: `${h} cm` }, note: `${qty} vasos idênticos.` },
      answer: num(bags, 'sacos', 0),
      distractors: [
        { value: num(Math.floor(total / bag), 'sacos', 0), why: 'Arredondou para baixo, deixando o último vaso sem substrato.' },
        { value: num(Math.ceil(liters / bag), 'sacos', 0), why: 'Calculou os sacos de um único vaso e esqueceu de multiplicar pela quantidade.' },
        { value: num(Math.ceil((round(((3.14 * h * (R * R + r * r)) / 3) / 1000, 2) * qty) / bag), 'sacos', 0), why: 'Esqueceu o termo $Rr$ do volume.' },
        { value: num(bags + qty, 'sacos', 0), why: 'Somou a quantidade de vasos ao número de sacos.' },
      ],
      solution: solution({
        formulaName: 'Volume, capacidade e arredondamento',
        formulaTex: '1\\,000\\ \\text{cm}^3 = 1\\ \\text{L}, \\quad n = \\left\\lceil \\frac{V_{total}}{c} \\right\\rceil',
        concept:
          'Calcula-se o volume de cada vaso em $\\text{cm}^3$, converte-se para litros, multiplica-se pela quantidade de vasos e divide-se pela capacidade do saco, arredondando para cima.',
        substitutionTex: `V = \\frac{3{,}14 \\cdot ${h}}{3}(${R}^2 + ${R} \\cdot ${r} + ${r}^2)`,
        steps: [
          `Volume de um vaso: ${fmt(oneCm3, 2)} $\\text{cm}^3$.`,
          `Convertendo: ${fmt(oneCm3, 2)} ÷ 1000 = ${fmt(liters, 2)} litros.`,
          `Total de ${qty} vasos: ${fmt(liters, 2)} × ${qty} = ${fmt(total, 2)} litros.`,
          `Sacos: ${fmt(total, 2)} ÷ ${bag} = ${fmt(total / bag, 2)} → ${bags} sacos.`,
        ],
        resultTex: `n = ${bags}\\ \\text{sacos}`,
        pitfalls: ['Converter $\\text{cm}^3$ em litros erradamente.', 'Arredondar para baixo.'],
        tip: 'Nomeie cada etapa (volume de um, total, sacos) e a conta deixa de ser confusa.',
      }),
      sig: `vaso-${R}|${r}|${h}|${bag}|${qty}`,
    };
    return finalize(rng, draft);
  },
};

export const frustumsGens: Gen[] = [
  volumeTroncoCone,
  elementos,
  areaLateral,
  volumeTroncoPiramide,
  corteSemelhante,
  capacidade,
  alturaFaltante,
  cupulas,
  macico,
  vasos,
];
