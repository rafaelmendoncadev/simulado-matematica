import { fmt, round } from '../../lib/utils';
import { PI_NOTE, choosePiStyle, finalize, moneyV, num, piValue, texUnit, textV, type Draft } from '../core';
import { NAMES, pythagoreanApothem, pythagoreanPair, solution, type Gen } from './common';

const TOPIC = 'piramides-cones' as const;

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* =========================================================================
   1. Volume da pirâmide
   ========================================================================= */
const volumePiramide: Gen = {
  id: 'pv-volume-piramide',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const variant = rng.int(0, 2);
    const obj = rng.pick([
      'uma pirâmide de cristais decorativos',
      'uma escultura de pedra em forma de pirâmide',
      'uma pirâmide de chocolate',
      'a ponta de uma torre',
      'uma pirâmide de apoio para porta',
    ]);
    let Ab: number;
    let h: number;
    let baseTex = '';
    let baseLabel = '';
    if (variant === 0) {
      const side = rng.int(3, 12);
      Ab = side * side;
      h = 3 * rng.int(2, 9);
      baseTex = `base quadrada com ${side} cm de lado`;
      baseLabel = `${side} cm`;
    } else if (variant === 1) {
      const a = rng.int(3, 10);
      const b = rng.int(3, 10);
      Ab = a * b;
      h = 3 * rng.int(2, 8);
      baseTex = `base retangular de ${a} cm por ${b} cm`;
      baseLabel = `${a} × ${b} cm`;
    } else {
      Ab = 3 * rng.int(6, 30);
      h = rng.int(4, 15);
      baseTex = `base com área de ${Ab} cm²`;
      baseLabel = `${Ab} cm²`;
    }
    const V = (Ab * h) / 3;
    const draft: Draft = {
      modelId: 'pv-volume-piramide',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${cap(obj)} tem formato de pirâmide regular de ${baseTex} e altura de ${h} cm. Qual é o volume dessa pirâmide, em $\\text{cm}^3$?`,
      figure: {
        kind: 'solid',
        solid: 'piramide',
        dims: { a: baseLabel, h: `${h} cm` },
        note: variant === 2 ? `Área da base = ${Ab} cm²` : undefined,
      },
      answer: num(V, 'cm³', 0),
      distractors: [
        { value: num(Ab * h, 'cm³', 0), why: 'Esqueceu de dividir por 3, calculando o volume do prisma correspondente.' },
        { value: num(round((Ab * h) / 2, 1), 'cm³', 1), why: 'Usou $\\frac{1}{2}$ no lugar de $\\frac{1}{3}$.' },
        { value: num(round((Ab * h) / 9, 1), 'cm³', 1), why: 'Dividiu por 3 duas vezes.' },
        { value: num(round(Ab + h / 3, 1), 'cm³', 1), why: 'Somou a área da base com a altura dividida por 3.' },
      ],
      solution: solution({
        formulaName: 'Volume da pirâmide',
        formulaTex: 'V = \\frac{A_b \\cdot h}{3}',
        concept:
          'A pirâmide ocupa exatamente um terço do prisma que tem a mesma base e a mesma altura. Por isso a fórmula é a do prisma dividida por 3.',
        substitutionTex: `V = \\frac{${Ab} \\cdot ${h}}{3}`,
        steps: [
          `Área da base: $A_b = ${Ab}\\ \\text{cm}^2$.`,
          `Produto: $A_b \\cdot h = ${Ab} \\cdot ${h} = ${fmt(Ab * h, 0)}$.`,
          `Dividindo por 3: $V = ${fmt(Ab * h, 0)} \\div 3 = ${fmt(V, 0)}\\ \\text{cm}^3$.`,
        ],
        resultTex: `V = ${fmt(V, 0)}\\ \\text{cm}^3`,
        pitfalls: ['Esquecer o terço.', 'Usar o apótema no lugar da altura.'],
        tip: 'Sempre que ver pirâmide, calcule o volume do prisma e corte em três partes iguais.',
      }),
      sig: `${variant}|${Ab}|${h}|${obj}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   2. Volume do cone
   ========================================================================= */
const volumeCone: Gen = {
  id: 'pv-volume-cone',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const obj = rng.pick([
      { o: 'uma casquinha de sorvete', u: 'cm' },
      { o: 'um copo cônico', u: 'cm' },
      { o: 'um monte de areia', u: 'm' },
      { o: 'uma pilha de milho', u: 'm' },
      { o: 'um funil cônico', u: 'cm' },
      { o: 'um enfeite de chapéu cônico', u: 'cm' },
    ]);
    const r = rng.int(2, 9);
    let h = rng.int(4, 20);
    const rem = (r * r * h) % 3;
    if (rem !== 0) h += 3 - rem;
    const k = (r * r * h) / 3;
    const style = choosePiStyle(rng, k);
    const u = `${obj.u}³`;
    const draft: Draft = {
      modelId: 'pv-volume-cone',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${cap(obj.o)} tem formato de cone reto com raio da base de ${r} ${obj.u} e altura de ${h} ${obj.u}. ${PI_NOTE[style]} Qual é o volume desse cone?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} ${obj.u}`, h: `${h} ${obj.u}` } },
      answer: piValue(style, k, u),
      distractors: [
        { value: piValue(style, 3 * k, u), why: 'Esqueceu de dividir por 3, usando a fórmula do cilindro.' },
        { value: piValue(style, 4 * k, u), why: 'Usou o diâmetro no lugar do raio.' },
        { value: piValue(style, 2 * k, u), why: 'Aplicou o fator $2\\pi$ da área lateral do cilindro.' },
        { value: piValue(style, k + r * r, u), why: 'Somou a área da base ao volume em vez de multiplicar.' },
      ],
      solution: solution({
        formulaName: 'Volume do cone',
        formulaTex: 'V = \\frac{\\pi r^2 h}{3}',
        concept:
          'O cone ocupa um terço do cilindro de mesma base e mesma altura. Primeiro se calcula a área da base circular e depois multiplica-se pela altura, dividindo tudo por 3.',
        substitutionTex: `V = \\frac{\\pi \\cdot ${r}^2 \\cdot ${h}}{3}`,
        steps: [
          `$r^2 = ${r}^2 = ${r * r}$.`,
          `$\\pi r^2 h = ${r * r} \\cdot ${h}\\pi = ${r * r * h}\\pi$.`,
          `Dividindo por 3: $V = ${fmt(r * r * h, 0)}\\pi \\div 3 = ${fmt(k, 0)}\\pi\\ \\text{${obj.u}}^3$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $V = ${fmt(k, 0)} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{${obj.u}}^3$.`
            : `Mantendo $\\pi$: $V = ${fmt(k, 0)}\\pi\\ \\text{${obj.u}}^3$.`,
        ],
        resultTex: style === 'approx' ? `V = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}` : `V = ${fmt(k, 0)}\\pi\\ ${texUnit(u)}`,
        pitfalls: ['Confundir o cone com o cilindro.', 'Trocar raio por diâmetro.', 'Usar a geratriz no cálculo do volume.'],
        tip: 'Cone = cilindro ÷ 3. A geratriz só aparece em área, nunca no volume.',
      }),
      sig: `${obj.o}|${r}|${h}|${style}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   3. Geratriz (Pitágoras no cone)
   ========================================================================= */
const geratriz: Gen = {
  id: 'pv-geratriz',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const { r, h, g } = pythagoreanPair(rng);
    const u = 'cm';
    const draft: Draft = {
      modelId: 'pv-geratriz',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Um cone reto tem raio da base medindo ${r} ${u} e altura medindo ${h} ${u}. A geratriz é o segmento que liga o ápice do cone a um ponto da circunferência da base. Qual é a medida da geratriz desse cone?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} ${u}`, h: `${h} ${u}`, g: 'g = ?' }, note: 'No cone reto, raio, altura e geratriz formam um triângulo retângulo.' },
      answer: num(g, u, 0),
      distractors: [
        { value: num(r + h, u, 0), why: 'Somou as duas medidas em vez de aplicar o teorema de Pitágoras.' },
        { value: num(r * r + h * h, u, 0), why: 'Esqueceu de extrair a raiz quadrada do resultado de Pitágoras.' },
        { value: num(Math.abs(h - r), u, 0), why: 'Subtraiu as medidas, como se a geratriz fosse a diferença.' },
        { value: num(round((r + h) / 2, 1), u, 1), why: 'Fez a média aritmética das duas medidas.' },
      ],
      solution: solution({
        formulaName: 'Relação fundamental do cone reto',
        formulaTex: 'g = \\sqrt{r^2 + h^2}',
        concept:
          'Cortando o cone reto pela metade passa-se um triângulo retângulo em que o raio e a altura são os catetos e a geratriz é a hipotenusa.',
        substitutionTex: `g = \\sqrt{${r}^2 + ${h}^2}`,
        steps: [
          `$r^2 = ${r * r}$ e $h^2 = ${h * h}$.`,
          `Soma dos quadrados: ${r * r} + ${h * h} = ${r * r + h * h}.`,
          `Raiz quadrada: $g = \\sqrt{${r * r + h * h}} = ${g}$ ${u}.`,
        ],
        resultTex: `g = ${g}\\ ${texUnit(u)}`,
        pitfalls: ['Somar os catetos em vez de usar a hipotenusa.', 'Esquecer a raiz quadrada.'],
        tip: 'Sempre desenhe o triângulo retângulo interno do cone: ele resolve geratriz, área lateral e problemas de corte.',
      }),
      sig: `g-${r}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   4. Elementos de pirâmides e cones
   ========================================================================= */
const elementos: Gen = {
  id: 'pv-elementos',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    if (rng.chance(0.6)) {
      const n = rng.int(4, 9);
      const names: Record<number, string> = { 4: 'quadrada', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal', 9: 'eneagonal' };
      const base = names[n]!;
      const F = n + 1;
      const V = n + 1;
      const A = 2 * n;
      const ok = `${F} faces, ${V} vértices e ${A} arestas`;
      const draft: Draft = {
        modelId: 'pv-elementos',
        topic: TOPIC,
        difficulty: 'facil',
        statement: `Uma pirâmide tem base ${base}. Quantas faces, vértices e arestas possui essa pirâmide, nessa ordem?`,
        answer: textV(ok),
        distractors: [
          { value: textV(`${n} faces, ${V} vértices e ${A} arestas`), why: 'Não contou a base entre as faces.' },
          { value: textV(`${F} faces, ${n} vértices e ${A} arestas`), why: 'Esqueceu o ápice ao contar os vértices.' },
          { value: textV(`${F} faces, ${V} vértices e ${n} arestas`), why: 'Contou só as arestas da base, ignorando as laterais.' },
          { value: textV(`${F} faces, ${V} vértices e ${A + 1} arestas`), why: 'Somou uma aresta imaginária a mais.' },
        ],
        solution: solution({
          formulaName: 'Elementos de uma pirâmide',
          formulaTex: 'F = n + 1, \\quad V = n + 1, \\quad A = 2n',
          concept:
            'A base tem $n$ lados, o que gera $n$ faces triangulares laterais mais a própria base. Os vértices são os $n$ da base mais o ápice, e as arestas são as $n$ da base mais as $n$ laterais.',
          substitutionTex: `n = ${n}`,
          steps: [
            `Faces: $n + 1 = ${n} + 1 = ${F}$.`,
            `Vértices: $n + 1 = ${V}$ (base mais ápice).`,
            `Arestas: $2n = ${A}$.`,
            `Euler: $V - A + F = ${V} - ${A} + ${F} = 2$. ✔`,
          ],
          resultTex: ok,
          pitfalls: ['Esquecer que a base também é uma face.', 'Não contar o ápice como vértice.'],
          tip: 'Para pirâmides, faces e vértices têm o mesmo número: $n+1$. As arestas são o dobro da base.',
        }),
        sig: `elem-pir-${n}`,
      };
      return finalize(rng, draft);
    }
    const items = [
      {
        ok: 'a geratriz',
        desc: 'segmento que liga o ápice do cone a qualquer ponto da circunferência da base',
        wrong: ['a altura', 'o apótema', 'o diâmetro', 'a corda'],
      },
      {
        ok: 'o apótema da face lateral',
        desc: 'altura de cada face triangular de uma pirâmide regular, medida a partir do ponto médio de uma aresta da base',
        wrong: ['a altura da pirâmide', 'a aresta da base', 'a diagonal da base', 'a geratriz'],
      },
      {
        ok: 'a altura',
        desc: 'segmento perpendicular à base que liga o ápice ao centro da base',
        wrong: ['a geratriz', 'o apótema', 'a aresta lateral', 'o raio'],
      },
    ];
    const it = rng.pick(items);
    const draft: Draft = {
      modelId: 'pv-elementos',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Nos sólidos estudados, como se chama o ${it.desc}?`,
      answer: textV(it.ok),
      distractors: it.wrong.slice(0, 4).map((w) => ({
        value: textV(w),
        why: `“${w}” tem outra definição: não corresponde ao segmento descrito no enunciado.`,
      })),
      solution: solution({
        formulaName: 'Elementos do cone e da pirâmide',
        formulaTex: '\\text{altura} \\perp \\text{base}, \\quad g^2 = r^2 + h^2, \\quad ap^2 = h^2 + \\left(\\frac{\\ell}{2}\\right)^2',
        concept:
          'Altura é sempre perpendicular à base. A geratriz é a “inclinada” do cone e o apótema é a inclinada da face da pirâmide.',
        substitutionTex: '\\text{definição do enunciado}',
        steps: [
          `O enunciado descreve: ${it.desc}.`,
          `Esse elemento é ${it.ok}.`,
          `Na relação do triângulo retângulo interno, ${it.ok === 'a geratriz' ? '$g^2 = r^2 + h^2$' : '$ap$ é a hipotenusa do triângulo formado pela altura e pelo apótema da base'}.`,
        ],
        resultTex: `\\text{${it.ok}}`,
        pitfalls: ['Confundir apótema com altura.', 'Achar que a geratriz pode ser menor que a altura.'],
        tip: 'Altura é vertical e perpendicular; geratriz e apótema são inclinadas e por isso são sempre maiores que a altura.',
      }),
      sig: `elem-def-${it.ok}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   5. Área lateral da pirâmide regular
   ========================================================================= */
const areaLateralPiramide: Gen = {
  id: 'pv-area-lateral-piramide',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const { a, h, ap } = pythagoreanApothem(rng);
    const l = 2 * a;
    const Al = 2 * l * ap;
    const At = Al + l * l;
    const obj = rng.pick([
      'uma pirâmide de cristal para marcador de página',
      'uma capa de concreto para o topo de um muro',
      'uma pirâmide decorativa em alumínio',
      'uma escultura em forma de pirâmide quadrangular regular',
    ]);
    const draft: Draft = {
      modelId: 'pv-area-lateral-piramide',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj)} tem forma de pirâmide quadrangular regular com aresta da base de ${l} cm, apótema da face lateral de ${ap} cm e altura de ${h} cm. Qual é a área lateral dessa pirâmide?`,
      figure: {
        kind: 'solid',
        solid: 'piramide',
        dims: { a: `${l} cm`, ap: `${ap} cm`, h: `${h} cm` },
        note: 'Apótema da face é a altura de cada triângulo lateral.',
      },
      answer: num(Al, 'cm²', 0),
      distractors: [
        { value: num(l * ap, 'cm²', 0), why: 'Calculou a área de um único triângulo lateral.' },
        { value: num(At, 'cm²', 0), why: 'Somou a área da base, encontrando a área total em vez da lateral.' },
        { value: num(2 * l * h, 'cm²', 0), why: 'Usou a altura da pirâmide no lugar do apótema da face.' },
        { value: num(l * l, 'cm²', 0), why: 'Apresentou a área da base.' },
      ],
      solution: solution({
        formulaName: 'Área lateral da pirâmide regular',
        formulaTex: 'A_l = \\frac{P \\cdot ap}{2}',
        concept:
          'Cada face lateral é um triângulo cuja base é a aresta da pirâmide e cuja altura é o apótema da face. Somando os quatro triângulos chega-se a $\\frac{P \\cdot ap}{2}$.',
        substitutionTex: `A_l = \\frac{4 \\cdot ${l} \\cdot ${ap}}{2}`,
        steps: [
          `Perímetro da base: $P = 4 \\cdot ${l} = ${4 * l}$ cm.`,
          `Área lateral: $A_l = \\frac{${4 * l} \\cdot ${ap}}{2} = ${Al}\\ \\text{cm}^2$.`,
          `Conferindo face a face: 4 triângulos de área $\\frac{${l} \\cdot ${ap}}{2} = ${(l * ap) / 2}$ cm².`,
        ],
        resultTex: `A_l = ${Al}\\ \\text{cm}^2`,
        pitfalls: ['Usar a altura da pirâmide no lugar do apótema.', 'Esquecer de multiplicar pelas quatro faces.'],
        tip: 'Área lateral de pirâmide regular é sempre semiperímetro × apótema da face.',
      }),
      sig: `alat-${l}|${ap}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   6. Área lateral do cone
   ========================================================================= */
const areaLateralCone: Gen = {
  id: 'pv-area-lateral-cone',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const { r, h, g } = pythagoreanPair(rng);
    const k = r * g;
    const style = choosePiStyle(rng, k);
    const obj = rng.pick([
      { o: 'um chapéu de festa de aniversário', note: 'O chapéu leva apenas a parte curva, sem a base.' },
      { o: 'uma cúpula cônica de luminária', note: 'A cúpula é aberta na base.' },
      { o: 'a superfície lateral de uma lona cônica de acampamento', note: 'Somente a parte curva será de lona.' },
      { o: 'um funil cônico de plástico', note: 'Considere apenas a superfície curva.' },
    ]);
    const u = 'cm²';
    const draft: Draft = {
      modelId: 'pv-area-lateral-cone',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj.o)} tem forma de cone reto com raio da base de ${r} cm e altura de ${h} cm. ${obj.note} ${PI_NOTE[style]} Qual é a área lateral desse cone?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} cm`, h: `${h} cm` }, note: 'A geratriz $g$ liga o ápice à borda da base: descubra-a antes de calcular a área.' },
      answer: piValue(style, k, u),
      distractors: [
        { value: piValue(style, r * h, u), why: 'Usou a altura no lugar da geratriz: $\\pi r h$.' },
        { value: piValue(style, 2 * r * g, u), why: 'Aplicou a fórmula da área lateral do cilindro.' },
        { value: piValue(style, r * (r + g), u), why: 'Calculou a área total, somando a base que não existe.' },
        { value: piValue(style, r * r * g, u), why: 'Elevou o raio ao quadrado, como no volume.' },
      ],
      solution: solution({
        formulaName: 'Área lateral do cone',
        formulaTex: 'g = \\sqrt{r^2 + h^2}, \\quad A_l = \\pi r g',
        concept:
          'A planificação lateral do cone é um setor circular de raio $g$. Sua área é $\\pi r g$: o raio da base aparece uma única vez, multiplicado pela geratriz.',
        substitutionTex: `g = \\sqrt{${r}^2 + ${h}^2} = ${g}, \\quad A_l = \\pi \\cdot ${r} \\cdot ${g}`,
        steps: [
          `Geratriz: $g = \\sqrt{${r * r} + ${h * h}} = \\sqrt{${r * r + h * h}} = ${g}$ cm.`,
          `Área lateral: $A_l = \\pi \\cdot ${r} \\cdot ${g} = ${k}\\pi\\ \\text{cm}^2$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $A_l = ${k} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2$.`
            : `Mantendo $\\pi$: $A_l = ${k}\\pi\\ \\text{cm}^2$.`,
        ],
        resultTex: style === 'approx' ? `A_l = ${fmt(round(k * 3.14, 2), 2)}\\ ${texUnit(u)}` : `A_l = ${k}\\pi\\ ${texUnit(u)}`,
        pitfalls: ['Usar a altura em vez da geratriz.', 'Confundir $\\pi r g$ com $2\\pi r g$.'],
        tip: 'Área lateral do cone não tem fatorial 2 e usa geratriz. Se o enunciado der a altura, calcule $g$ primeiro.',
      }),
      sig: `alcone-${r}|${h}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   7. Área total do cone
   ========================================================================= */
const areaTotalCone: Gen = {
  id: 'pv-area-total-cone',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const { r, h, g } = pythagoreanPair(rng);
    const k = r * (r + g);
    const style = choosePiStyle(rng, k);
    const obj = rng.pick([
      'uma casquinha de sorvete fechada no fundo',
      'um cone de papelão usado como embalagem',
      'uma peça cônica de papelão que será pintada por fora e por dentro da base',
      'um chapeuzinho de palhaço completo',
    ]);
    const draft: Draft = {
      modelId: 'pv-area-total-cone',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${cap(obj)} tem formato de cone reto com raio da base de ${r} cm e geratriz de ${g} cm, sendo a altura de ${h} cm. ${PI_NOTE[style]} Qual é a área total desse cone?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} cm`, g: `${g} cm`, h: `${h} cm` } },
      answer: piValue(style, k, 'cm²'),
      distractors: [
        { value: piValue(style, r * g, 'cm²'), why: 'Calculou só a área lateral e esqueceu a base circular.' },
        { value: piValue(style, 2 * r * (r + g), 'cm²'), why: 'Duplicou a fórmula, confundindo com o cilindro.' },
        { value: piValue(style, r * (r + h), 'cm²'), why: 'Substituiu a geratriz pela altura.' },
        { value: piValue(style, r * r + 2 * r * g, 'cm²'), why: 'Usou $2\\pi r g$ na parte lateral.' },
      ],
      solution: solution({
        formulaName: 'Área total do cone',
        formulaTex: 'A_t = \\pi r (r + g)',
        concept: 'Área total é a soma da parte curva com a base: $\\pi r g + \\pi r^2 = \\pi r (r + g)$.',
        substitutionTex: `A_t = \\pi \\cdot ${r} \\cdot (${r} + ${g})`,
        steps: [
          `Soma dentro dos parênteses: $r + g = ${r} + ${g} = ${r + g}$.`,
          `Área total: $A_t = \\pi \\cdot ${r} \\cdot ${r + g} = ${k}\\pi\\ \\text{cm}^2$.`,
          style === 'approx'
            ? `Com $\\pi = 3{,}14$: $A_t = ${k} \\cdot 3{,}14 = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2$.`
            : `Mantendo $\\pi$: $A_t = ${k}\\pi\\ \\text{cm}^2$.`,
        ],
        resultTex: style === 'approx' ? `A_t = ${fmt(round(k * 3.14, 2), 2)}\\ \\text{cm}^2` : `A_t = ${k}\\pi\\ \\text{cm}^2`,
        pitfalls: ['Usar a altura em vez da geratriz.', 'Esquecer a base na área total.'],
        tip: 'Guarde o par: lateral $\\pi r g$ e total $\\pi r (r + g)$. A diferença entre elas é exatamente a base.',
      }),
      sig: `atcone-${r}|${g}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   8. Altura a partir da geratriz
   ========================================================================= */
const alturaDoCone: Gen = {
  id: 'pv-altura-cone',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const { r, h, g } = pythagoreanPair(rng);
    const draft: Draft = {
      modelId: 'pv-altura-cone',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Um funil cônico tem raio da boca medindo ${r} cm e geratriz medindo ${g} cm. Qual é a altura desse funil?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} cm`, g: `${g} cm`, h: 'h = ?' } },
      answer: num(h, 'cm', 0),
      distractors: [
        { value: num(g - r, 'cm', 0), why: 'Subtraiu o raio da geratriz, o que não vale em triângulo retângulo.' },
        { value: num(round(Math.sqrt(g * g + r * r), 1), 'cm', 1), why: 'Somou os quadrados em vez de subtrair.' },
        { value: num(g + r, 'cm', 0), why: 'Somou as medidas.' },
        { value: num(round((g * g - r * r) / 10, 1), 'cm', 1), why: 'Esqueceu de extrair a raiz quadrada.' },
      ],
      solution: solution({
        formulaName: 'Pitágoras aplicado ao cone reto',
        formulaTex: 'h = \\sqrt{g^2 - r^2}',
        concept:
          'No cone reto, raio, altura e geratriz formam um triângulo retângulo em que a geratriz é a hipotenusa. Para achar a altura, isola-se um dos catetos.',
        substitutionTex: `h = \\sqrt{${g}^2 - ${r}^2}`,
        steps: [
          `$g^2 = ${g * g}$ e $r^2 = ${r * r}$.`,
          `Diferença: $${g * g} - ${r * r} = ${g * g - r * r}$.`,
          `$h = \\sqrt{${g * g - r * r}} = ${h}$ cm.`,
        ],
        resultTex: `h = ${h}\\ \\text{cm}`,
        pitfalls: ['Inverter a subtração.', 'Não perceber que a geratriz é a hipotenusa.'],
        tip: 'Isole o que falta: se conhece $r$ e $h$, ache $g$; se conhece $g$ e $r$, ache $h$.',
      }),
      sig: `altcone-${r}|${g}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   9. Aplicação: caminhões de areia
   ========================================================================= */
const monteAreia: Gen = {
  id: 'pv-monte-areia',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const r = 3 * rng.int(1, 2);
    const h = rng.int(3, 9);
    const V = round((3.14 * r * r * h) / 3, 2);
    const truck = rng.pick([4, 6, 8]);
    const trips = Math.ceil(V / truck);
    const draft: Draft = {
      modelId: 'pv-monte-areia',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Em uma obra, um monte de areia tem forma aproximada de cone reto com ${2 * r} m de diâmetro da base e ${h} m de altura. Adote $\\pi = 3{,}14$. Cada caminhão transporta ${truck} $\\text{m}^3$ de areia por viagem. Qual é o número mínimo de viagens necessárias para retirar toda a areia desse monte?`,
      figure: { kind: 'solid', solid: 'cone', dims: { d: `${2 * r} m`, h: `${h} m` }, note: 'A areia assume a forma de um cone reto.' },
      answer: num(trips, 'viagens', 0),
      distractors: [
        { value: num(Math.floor(V / truck), 'viagens', 0), why: 'Arredondou o número de viagens para baixo, deixando sobra de areia.' },
        { value: num(trips + 1, 'viagens', 0), why: 'Somou uma viagem extra sem necessidade.' },
        { value: num(round(V / (truck * 4), 1), 'viagens', 1), why: 'Usou o diâmetro no lugar do raio, quadruplicando o volume.' },
        { value: num(Math.ceil((V * 3) / truck), 'viagens', 0), why: 'Esqueceu de dividir o volume por 3, calculando o cilindro correspondente.' },
      ],
      solution: solution({
        formulaName: 'Volume do cone e arredondamento por excesso',
        formulaTex: 'V = \\frac{\\pi r^2 h}{3}, \\quad n = \\lceil V / c \\rceil',
        concept:
          'Depois de calcular o volume, divide-se pela capacidade do caminhão. Como viagem não existe em parte, o resultado é arredondado para cima.',
        substitutionTex: `r = \\frac{${2 * r}}{2} = ${r}, \\quad V = \\frac{3{,}14 \\cdot ${r}^2 \\cdot ${h}}{3}`,
        steps: [
          `Raio: $r = ${2 * r} \\div 2 = ${r}$ m.`,
          `Volume: $V = \\frac{3{,}14 \\cdot ${r * r} \\cdot ${h}}{3} = ${fmt(V, 2)}\\ \\text{m}^3$.`,
          `Viagens: $${fmt(V, 2)} \\div ${truck} = ${fmt(V / truck, 2)}$.`,
          `Arredondando por excesso: ${trips} viagens.`,
        ],
        resultTex: `n = ${trips}\\ \\text{viagens}`,
        pitfalls: ['Arredondar para baixo.', 'Esquecer o terço do cone.', 'Usar o diâmetro na fórmula.'],
        tip: 'Em problemas de transporte ou de quantidade de latas, o arredondamento é sempre por excesso.',
      }),
      sig: `areia-${r}|${h}|${truck}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   10. Pirâmide × prisma (relação 1/3)
   ========================================================================= */
const relacaoPrisma: Gen = {
  id: 'pv-relacao-prisma',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const V = 3 * rng.int(20, 200);
    const name = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'pv-relacao-prisma',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `${name} montou um prisma e uma pirâmide que têm exatamente a mesma base e a mesma altura. O volume do prisma é de ${V} $\\text{cm}^3$. Qual é o volume da pirâmide?`,
      figure: {
        kind: 'solid',
        solid: 'piramide',
        dims: { a: 'mesma base', h: 'mesma altura' },
        note: `Prisma correspondente tem volume ${V} cm³.`,
      },
      answer: num(V / 3, 'cm³', 0),
      distractors: [
        { value: num(V / 2, 'cm³', 0), why: 'Confundiu a pirâmide com o cilindro/cone divididos por 2.' },
        { value: num((2 * V) / 3, 'cm³', 0), why: 'Calculou a parte que sobra do prisma, e não a pirâmide.' },
        { value: num(V, 'cm³', 0), why: 'Achou que os dois sólidos têm o mesmo volume.' },
        { value: num(3 * V, 'cm³', 0), why: 'Inverteu a relação, multiplicando por 3.' },
      ],
      solution: solution({
        formulaName: 'Relação entre pirâmide e prisma',
        formulaTex: 'V_{pir\\^amide} = \\frac{1}{3} V_{prisma}',
        concept:
          'Pirâmides e prismas com a mesma base e altura têm volumes na razão 1 para 3. O mesmo vale para cone e cilindro.',
        substitutionTex: `V = \\frac{${V}}{3}`,
        steps: [
          `Aplicando a relação: $V = \\frac{${V}}{3} = ${V / 3}\\ \\text{cm}^3$.`,
          `Prova: ${V / 3} × 3 = ${V}. ✔`,
        ],
        resultTex: `V = ${V / 3}\\ \\text{cm}^3`,
        pitfalls: ['Usar a razão 1/2.', 'Achar que a forma não altera o volume.'],
        tip: 'Guarde o trio prisma-cilindro (mesmo volume) e pirâmide-cone (um terço).',
      }),
      sig: `rel-${V}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   11. Custo de lona em tenda piramidal
   ========================================================================= */
const tenda: Gen = {
  id: 'pv-tenda-custo',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const { a, h, ap } = pythagoreanApothem(rng);
    const l = 2 * a;
    const Al = 2 * l * ap;
    const door = rng.pick([1, 1.5, 2]);
    const area = round(Al - door, 2);
    const price = rng.pick([20, 24, 30, 40, 45]);
    const cost = round(area * price, 2);
    const city = rng.pick(['Curitiba', 'Natal', 'Belém', 'Cuiabá', 'Ribeirão Preto']);
    const draft: Draft = {
      modelId: 'pv-tenda-custo',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Uma tenda de acampamento em ${city} tem a forma de uma pirâmide quadrangular regular com ${l} m de aresta na base, ${ap} m de apótema das faces e ${fmt(h, 0)} m de altura. A lona que recobre as quatro faces laterais precisa de um recorte de ${fmt(door, 1)} $\\text{m}^2$ a menos por causa da porta. Se cada metro quadrado de lona custa R$ ${fmt(price, 0)}, qual é o custo da lona dessa tenda?`,
      figure: { kind: 'solid', solid: 'piramide', dims: { a: `${l} m`, ap: `${ap} m`, h: `${h} m` }, note: 'A base (chão) não é feita de lona.' },
      answer: moneyV(cost),
      distractors: [
        { value: moneyV(round(Al * price, 2)), why: 'Não descontou a área da porta.' },
        { value: moneyV(round((Al + l * l - door) * price, 2)), why: 'Incluiu o chão da tenda, que é a base quadrada.' },
        { value: moneyV(round((l * ap - door) * price, 2)), why: 'Calculou apenas uma das quatro faces.' },
        { value: moneyV(round(((l * l * h) / 3) * price, 2)), why: 'Usou o volume da pirâmide em vez da área.' },
      ],
      solution: solution({
        formulaName: 'Área lateral da pirâmide e custo',
        formulaTex: 'A_l = \\frac{P \\cdot ap}{2}, \\quad \\text{custo} = A \\cdot p',
        concept:
          'Primeiro calcula-se quanto de lona a tenda consome (área lateral menos a porta) e só então multiplica-se pelo preço por metro quadrado.',
        substitutionTex: `A_l = \\frac{4 \\cdot ${l} \\cdot ${ap}}{2} - ${fmt(door, 1)}`,
        steps: [
          `Perímetro: $P = 4 \\cdot ${l} = ${4 * l}$ m.`,
          `Área lateral: $A_l = \\frac{${4 * l} \\cdot ${ap}}{2} = ${Al}\\ \\text{m}^2$.`,
          `Descontando a porta: ${Al} − ${fmt(door, 1)} = ${fmt(area, 2)} $\\text{m}^2$.`,
          `Custo: ${fmt(area, 2)} × R$ ${fmt(price, 0)} = R$ ${fmt(cost, 2)}.`,
        ],
        resultTex: `\\text{custo} = \\text{R\\$}\\ ${fmt(cost, 2)}`,
        pitfalls: ['Esquecer de descontar a porta.', 'Somar a base.', 'Usar a altura em vez do apótema.'],
        tip: 'Separe o problema em dois: primeiro a geometria (quantos m²), depois o dinheiro.',
      }),
      sig: `tenda-${l}|${ap}|${door}|${price}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   12. Cone removido de um cilindro
   ========================================================================= */
const cilindroEscavado: Gen = {
  id: 'pv-cilindro-cone',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const V = 3 * rng.int(30, 300);
    const rest = (2 * V) / 3;
    const draft: Draft = {
      modelId: 'pv-cilindro-cone',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `De um bloco cilíndrico de madeira com volume de ${V} $\\text{cm}^3$ será retirado um cone que tem a mesma base e a mesma altura do cilindro. Qual é o volume da parte de madeira que sobra?`,
      figure: {
        kind: 'solid',
        solid: 'cone',
        dims: { r: 'r', h: 'h' },
        note: `Cone com a mesma base e altura do cilindro de ${V} cm³.`,
      },
      answer: num(rest, 'cm³', 0),
      distractors: [
        { value: num(V / 3, 'cm³', 0), why: 'Apresentou o volume retirado (o cone), e não o que sobra.' },
        { value: num(V / 2, 'cm³', 0), why: 'Presumiu que a metade foi retirada.' },
        { value: num(V, 'cm³', 0), why: 'Não descontou o cone.' },
        { value: num((3 * V) / 4, 'cm³', 0), why: 'Usou a razão errada entre cone e cilindro.' },
      ],
      solution: solution({
        formulaName: 'Cone e cilindro de mesma base e altura',
        formulaTex: 'V_{cone} = \\frac{V_{cil}}{3}, \\quad V_{sobra} = V_{cil} - V_{cone}',
        concept:
          'O cone vale um terço do cilindro correspondente, então sobram dois terços do volume original.',
        substitutionTex: `V_{sobra} = ${V} - \\frac{${V}}{3}`,
        steps: [
          `Volume retirado: $\\frac{${V}}{3} = ${V / 3}\\ \\text{cm}^3$.`,
          `Sobra: $${V} - ${V / 3} = ${rest}\\ \\text{cm}^3$.`,
        ],
        resultTex: `V_{sobra} = ${rest}\\ \\text{cm}^3`,
        pitfalls: ['Responder o volume do cone em vez da sobra.', 'Usar metade no lugar de um terço.'],
        tip: 'Leia a pergunta com atenção: “quanto sobra” é diferente de “quanto foi retirado”.',
      }),
      sig: `escav-${V}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   13. Semelhança no copo cônico
   ========================================================================= */
const copico: Gen = {
  id: 'pv-copo-semelhante',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const cases = [
      { frac: 1 / 2, cap: 240, text: 'a metade da altura' },
      { frac: 1 / 3, cap: 270, text: 'um terço da altura' },
      { frac: 1 / 4, cap: 320, text: 'um quarto da altura' },
    ];
    const c = rng.pick(cases);
    const amount = Math.round(c.cap * c.frac ** 3);
    const draft: Draft = {
      modelId: 'pv-copo-semelhante',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Um copo cônico tem o vértice para baixo e comporta ${c.cap} mL quando cheio até a borda. Quando o suco atinge ${c.text} da altura do copo, quantos mililitros de suco há no copo?`,
      figure: {
        kind: 'solid',
        solid: 'cone',
        dims: { h: c.text, r: 'r' },
        note: `Cone cheio: ${c.cap} mL.`,
      },
      answer: num(amount, 'mL', 0),
      distractors: [
        { value: num(Math.round(c.cap * c.frac), 'mL', 0), why: 'Achou que a altura pela metade significa volume pela metade, ignorando a semelhança.' },
        { value: num(Math.round(c.cap * c.frac ** 2), 'mL', 0), why: 'Elevou a razão ao quadrado, como se fosse área.' },
        { value: num(Math.round(c.cap * (1 - c.frac)), 'mL', 0), why: 'Calculou o que falta para encher, e não o líquido existente.' },
        { value: num(Math.round(c.cap * c.frac ** 3) + 10, 'mL', 0), why: 'Erro de conta na potenciação da razão.' },
      ],
      solution: solution({
        formulaName: 'Razão de volumes em sólidos semelhantes',
        formulaTex: '\\frac{V_{pequeno}}{V_{grande}} = \\left(\\frac{h}{H}\\right)^3',
        concept:
          'A superfície do líquido é paralela à boca do copo, então o cone menor é semelhante ao cone grande. Volumes de sólidos semelhantes variam com o cubo da razão de semelhança.',
        substitutionTex: `V = ${c.cap} \\cdot \\left(${c.frac === 1 / 2 ? '\\frac{1}{2}' : c.frac === 1 / 3 ? '\\frac{1}{3}' : '\\frac{1}{4}'}\\right)^3`,
        steps: [
          `Razão das alturas: $k = ${c.frac === 1 / 2 ? '1/2' : c.frac === 1 / 3 ? '1/3' : '1/4'}$.`,
          `Razão dos volumes: $k^3 = ${c.frac === 1 / 2 ? '1/8' : c.frac === 1 / 3 ? '1/27' : '1/64'}$.`,
          `Volume de suco: $${c.cap} \\div ${c.frac === 1 / 2 ? 8 : c.frac === 1 / 3 ? 27 : 64} = ${amount}$ mL.`,
        ],
        resultTex: `V = ${amount}\\ \\text{mL}`,
        pitfalls: ['Usar a razão linear diretamente.', 'Elevar ao quadrado em vez de ao cubo.'],
        tip: 'Razão linear $k$ → área $k^2$ → volume $k^3$. Decore a escadinha.',
      }),
      sig: `copo-${c.cap}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   14. Grande pirâmide (estimativa)
   ========================================================================= */
const queops: Gen = {
  id: 'pv-queops',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const l = rng.pick([120, 140, 180, 210, 230]);
    const h = rng.pick([60, 90, 120, 150]);
    const V = (l * l * h) / 3;
    const block = rng.pick([30, 40, 60, 90]);
    const name = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'pv-queops',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Em um projeto escolar, ${name} estimou o volume de uma pirâmide de base quadrada usando as medidas arredondadas de ${l} m de aresta da base e ${h} m de altura. Para comparar com um prédio, ela calculou quantos blocos retangulares de ${block} $\\text{m}^3$ seriam necessários para ocupar esse volume. Qual é o número aproximado de blocos, arredondando o resultado para o inteiro mais próximo?`,
      figure: { kind: 'solid', solid: 'piramide', dims: { a: `${l} m`, h: `${h} m` }, note: 'Pirâmide de base quadrada.' },
      answer: num(Math.round(V / block), 'blocos', 0),
      distractors: [
        { value: num(Math.round((l * l * h) / block), 'blocos', 0), why: 'Esqueceu de dividir por 3, usando a fórmula do prisma.' },
        { value: num(Math.round(V / 3 / block), 'blocos', 0), why: 'Dividiu por 3 duas vezes.' },
        { value: num(Math.round((l * h) / 3 / block), 'blocos', 0), why: 'Não elevou a aresta da base ao quadrado.' },
        { value: num(Math.round((V / block) * 2), 'blocos', 0), why: 'Duplicou o resultado ao converter a unidade.' },
      ],
      solution: solution({
        formulaName: 'Volume da pirâmide e comparação',
        formulaTex: 'V = \\frac{\\ell^2 h}{3}, \\quad n = \\frac{V}{V_{bloco}}',
        concept:
          'Problema em duas etapas: primeiro o volume da pirâmide e, em seguida, a divisão pelo volume de cada bloco para descobrir quantos caberiam.',
        substitutionTex: `V = \\frac{${l}^2 \\cdot ${h}}{3}`,
        steps: [
          `$\\ell^2 = ${l}^2 = ${l * l}\\ \\text{m}^2$.`,
          `Volume: $V = \\frac{${l * l} \\cdot ${h}}{3} = ${fmt(V, 0)}\\ \\text{m}^3$.`,
          `Blocos: ${fmt(V, 0)} ÷ ${block} = ${fmt(V / block, 1)} ≈ ${Math.round(V / block)}.`,
        ],
        resultTex: `n = ${Math.round(V / block)}\\ \\text{blocos}`,
        pitfalls: ['Esquecer o terço da pirâmide.', 'Arredondar antes da divisão final.'],
        tip: 'Em problemas longos, escreva o resultado de cada etapa com unidade: isso evita perder um fator no caminho.',
      }),
      sig: `queops-${l}|${h}|${block}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   15. Chapéu / quantidade de peças (multi-stage)
   ========================================================================= */
const cartolina: Gen = {
  id: 'pv-chapeus',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const { r, h, g } = pythagoreanPair(rng);
    const area = round(3.14 * r * g, 2);
    const pools = [600, 800, 1000, 1200, 1256, 1500, 2000, 2400, 3000, 4000];
    const fit = pools.filter((p) => Math.floor(p / area) >= 2 && Math.floor(p / area) <= 40);
    const sheet = fit.length ? rng.pick(fit) : Math.round(area * 7);
    const count = Math.floor(sheet / area);
    const draft: Draft = {
      modelId: 'pv-chapeus',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Para uma festa, serão feitos chapéus cônicos de cartolina com raio da base de ${r} cm e altura de ${h} cm, sem a base. Cada cartolina disponível tem ${sheet} $\\text{cm}^2$ de área útil e não haverá aproveitamento de sobras. Usando $\\pi = 3{,}14$, quantos chapéus é possível fazer com uma cartolina?`,
      figure: { kind: 'solid', solid: 'cone', dims: { r: `${r} cm`, h: `${h} cm` }, note: 'Chapéu sem base: conta apenas a área lateral.' },
      answer: num(count, 'chapéus', 0),
      distractors: [
        { value: num(Math.ceil(sheet / area), 'chapéus', 0), why: 'Arredondou para cima, mas a sobra de cartolina não forma um chapéu inteiro.' },
        { value: num(Math.floor(sheet / (3.14 * r * h)), 'chapéus', 0), why: 'Usou a altura no lugar da geratriz, aumentando o número de chapéus.' },
        { value: num(Math.floor(sheet / (3.14 * r * (r + g))), 'chapéus', 0), why: 'Calculou a área total do cone, incluindo a base que o chapéu não tem.' },
        { value: num(count * 2, 'chapéus', 0), why: 'Duplicou o resultado ao dividir por $2\\pi r g$.' },
      ],
      solution: solution({
        formulaName: 'Área lateral do cone e divisão inteira',
        formulaTex: 'A_l = \\pi r g, \\quad n = \\left\\lfloor \\frac{A_{cartolina}}{A_l} \\right\\rfloor',
        concept:
          'Cada chapéu consome a área lateral do cone. Dividindo a área disponível pelo consumo de um chapéu e descartando a parte fracionária, obtemos a quantidade inteira possível.',
        substitutionTex: `A_l = 3{,}14 \\cdot ${r} \\cdot ${g}`,
        steps: [
          `Geratriz: $g = \\sqrt{${r}^2 + ${h}^2} = ${g}$ cm.`,
          `Área de um chapéu: $A_l = 3{,}14 \\cdot ${r} \\cdot ${g} = ${fmt(area, 2)}\\ \\text{cm}^2$.`,
          `Divisão: ${sheet} ÷ ${fmt(area, 2)} = ${fmt(sheet / area, 2)}.`,
          `Parte inteira: ${count} chapéus.`,
        ],
        resultTex: `n = ${count}\\ \\text{chapéus}`,
        pitfalls: ['Arredondar para cima.', 'Esquecer a geratriz.', 'Incluir a base.'],
        tip: 'Pergunte-se se a sobra serve: em contagem de objetos inteiros, usa-se a parte inteira.',
      }),
      sig: `chapeu-${r}|${h}|${sheet}`,
    };
    return finalize(rng, draft);
  },
};

export const pyramidsConesGens: Gen[] = [
  volumePiramide,
  volumeCone,
  geratriz,
  elementos,
  areaLateralPiramide,
  areaLateralCone,
  areaTotalCone,
  alturaDoCone,
  monteAreia,
  relacaoPrisma,
  tenda,
  cilindroEscavado,
  copico,
  queops,
  cartolina,
];
