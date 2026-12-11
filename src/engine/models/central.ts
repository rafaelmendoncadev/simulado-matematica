import { Rng } from '../../lib/rng';
import { fmt, round } from '../../lib/utils';
import { finalize, num, textV, type Draft } from '../core';
import { NAMES, median, modes, solution, type Gen } from './common';

const TOPIC = 'tendencia-central' as const;

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Lista de `n` inteiros entre min e max com soma exatamente `sum`. */
function listWithSum(rng: Rng, n: number, sum: number, min: number, max: number): number[] {
  for (let attempt = 0; attempt < 300; attempt++) {
    const vals: number[] = [];
    let left = sum;
    let ok = true;
    for (let i = 0; i < n - 1; i++) {
      const low = Math.max(min, left - max * (n - i - 1));
      const high = Math.min(max, left - min * (n - i - 1));
      if (low > high) {
        ok = false;
        break;
      }
      const v = rng.int(low, high);
      vals.push(v);
      left -= v;
    }
    if (ok && vals.length === n - 1 && left >= min && left <= max) {
      vals.push(left);
      return rng.shuffle(vals);
    }
  }
  const fill = Math.round(sum / n);
  const out = Array.from({ length: n }, () => fill);
  out[0] += sum - fill * n;
  return out;
}

/** Lista com valores distintos. */
function distinctList(rng: Rng, n: number, min: number, max: number): number[] {
  const used = new Set<number>();
  const out: number[] = [];
  let guard = 0;
  while (out.length < n && guard < 500) {
    guard++;
    const v = rng.int(min, max);
    if (used.has(v)) continue;
    used.add(v);
    out.push(v);
  }
  return out;
}

/* =========================================================================
   1. Média aritmética simples
   ========================================================================= */
const mediaSimples: Gen = {
  id: 'tm-media-simples',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const n = rng.int(4, 6);
    const target = rng.int(5, 9);
    const values = listWithSum(rng, n, target * n, 0, 10);
    const sum = values.reduce((s, v) => s + v, 0);
    const med = median(values);
    const student = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'tm-media-simples',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `${student} obteve as seguintes notas em matemática: ${values.join(', ')}. Qual é a média aritmética simples dessas ${n} notas?`,
      figure: {
        kind: 'table',
        title: 'Notas do semestre',
        headers: values.map((_, i) => `${i + 1}ª avaliaçao`.replace('avaliaçao', 'avaliação')),
        rows: [values.map(String)],
        note: `Total de avaliações: ${n}`,
      },
      answer: num(target, 'pontos', 1),
      distractors: [
        { value: num(sum, 'pontos', 1), why: 'Somou as notas e esqueceu de dividir pela quantidade delas.' },
        { value: num(med, 'pontos', 1), why: 'Calculou a mediana, confundindo as duas medidas.' },
        { value: num(Math.max(...values), 'pontos', 1), why: 'Copiou a maior nota, que não representa o conjunto.' },
        { value: num(round(sum / (n + 1), 1), 'pontos', 1), why: 'Dividiu por uma avaliação a mais do que existia.' },
      ],
      solution: solution({
        formulaName: 'Média aritmética simples',
        formulaTex: '\\bar{x} = \\frac{x_1 + x_2 + \\cdots + x_n}{n}',
        concept: 'A média é o valor que cada nota teria se todas fossem iguais: soma-se tudo e divide-se pelo número de dados.',
        substitutionTex: `\\bar{x} = \\frac{${values.join(' + ')}}{${n}}`,
        steps: [`Soma: ${values.join(' + ')} = ${sum}.`, `Divisão: ${sum} ÷ ${n} = ${fmt(target, 1)}.`],
        resultTex: `\\bar{x} = ${fmt(target, 1)}`,
        pitfalls: ['Esquecer de contar uma nota no denominador.', 'Confundir média com mediana.'],
        tip: 'Some em uma linha e divida na outra. Depois confira: a média deve ficar entre a menor e a maior nota.',
      }),
      sig: `media-${values.join(',')}|${target}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   2. Mediana com quantidade ímpar de dados
   ========================================================================= */
const medianaImpar: Gen = {
  id: 'tm-mediana-impar',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const ctx = rng.pick([
      { o: 'os tempos de deslocamento casa-escola de cinco estudantes', unit: 'min', min: 12, max: 68 },
      { o: 'as alturas de cinco jogadores de um time de vôlei', unit: 'cm', min: 165, max: 208 },
      { o: 'os preços cobrados por cinco oficinas mecânicas', unit: 'reais', min: 60, max: 340 },
    ]);
    const n = 5;
    const values = distinctList(rng, n, ctx.min, ctx.max);
    const sorted = [...values].sort((a, b) => a - b);
    const med = sorted[(n - 1) / 2]!;
    const mean = round(values.reduce((s, v) => s + v, 0) / n, 1);
    const draft: Draft = {
      modelId: 'tm-mediana-impar',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Foram pesquisados os seguintes dados sobre ${ctx.o} (em ${ctx.unit}): ${values.join(', ')}. Qual é a mediana dessa série?`,
      figure: {
        kind: 'table',
        title: 'Dados pesquisados',
        headers: values.map((_, i) => `${i + 1}`),
        rows: [values.map(String)],
        note: `Unidade: ${ctx.unit}`,
      },
      answer: num(med, ctx.unit, 1),
      distractors: [
        { value: num(mean, ctx.unit, 1), why: 'Calculou a média em vez da mediana.' },
        { value: num(sorted[(n - 1) / 2 + 1] ?? sorted[n - 1]!, ctx.unit, 1), why: 'Ordenou os dados, mas escolheu a posição errada.' },
        { value: num(round((sorted[0]! + sorted[n - 1]!) / 2, 1), ctx.unit, 1), why: 'Fez a média entre o menor e o maior valor.' },
        { value: num(sorted[n - 1]!, ctx.unit, 1), why: 'Copiou o maior valor da lista.' },
      ],
      solution: solution({
        formulaName: 'Mediana com número ímpar de dados',
        formulaTex: '\\text{mediana} = x_{(n+1)/2}',
        concept:
          'A mediana é o valor central depois de ordenar os dados do menor para o maior. Com quantidade ímpar, existe um único termo no meio.',
        substitutionTex: `n = ${n} \\Rightarrow \\text{posição central} = \\frac{${n} + 1}{2} = ${(n + 1) / 2}`,
        steps: [
          `Ordem crescente: ${sorted.join(', ')}.`,
          `Valor central, ${(n + 1) / 2}º lugar: ${med} ${ctx.unit}.`,
          `Compare com a média: ${fmt(mean, 1)} ${ctx.unit}. Elas podem ser diferentes.`,
        ],
        resultTex: `${med}\\ \\text{${ctx.unit}}`,
        pitfalls: ['Esquecer de ordenar antes de escolher o termo central.', 'Usar a média no lugar da mediana.'],
        tip: 'Sempre reescreva a lista em ordem crescente antes de procurar a mediana.',
      }),
      sig: `mediana-${sorted.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   3. Moda
   ========================================================================= */
const moda: Gen = {
  id: 'tm-moda',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const n = rng.int(9, 12);
    const modeValue = rng.int(1, 10);
    const reps = rng.int(3, Math.min(4, n - 5));
    const others = distinctList(rng, n - reps, 0, 10).filter((v) => v !== modeValue);
    const values = rng.shuffle([...Array.from({ length: reps }, () => modeValue), ...others]);
    const rol = [...values].sort((a, b) => a - b);
    const mean = round(values.reduce((s, v) => s + v, 0) / values.length, 1);
    const med = median(values);
    const ctx = rng.pick([
      { o: 'as notas obtidas por uma turma em um quiz de matemática', unit: 'pontos' },
      { o: 'o número de gols marcados por jogadores de um time no campeonato', unit: 'gols' },
      { o: 'as idades dos participantes de uma oficina de robótica', unit: 'anos' },
    ]);
    const draft: Draft = {
      modelId: 'tm-moda',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Em uma pesquisa foram registrados os seguintes dados sobre ${ctx.o}: ${rol.join(', ')}. Qual é a moda desse conjunto de dados?`,
      figure: {
        kind: 'table',
        title: 'Rol em ordem crescente',
        headers: rol.map((_, i) => `${i + 1}º`),
        rows: [rol.map(String)],
        note: `Total de dados: ${rol.length}`,
      },
      answer: num(modeValue, ctx.unit, 0),
      distractors: [
        { value: num(reps, ctx.unit, 0), why: 'Confundiu a moda com o número de vezes que ela aparece (a frequência).' },
        { value: num(mean, ctx.unit, 1), why: 'Calculou a média aritmética em vez da moda.' },
        { value: num(med, ctx.unit, 1), why: 'Apresentou a mediana no lugar da moda.' },
        { value: num(rol[rol.length - 1]!, ctx.unit, 0), why: 'Escolheu o maior valor da lista, e não o mais frequente.' },
      ],
      solution: solution({
        formulaName: 'Moda',
        formulaTex: 'mo = \\text{valor de maior frequência}',
        concept: 'Moda é o valor que aparece com maior frequência. Não envolve conta nenhuma: apenas contagem.',
        substitutionTex: `f(${modeValue}) = ${reps}`,
        steps: [
          `Contando as repetições, o valor ${modeValue} aparece ${reps} vezes.`,
          'Nenhum outro valor aparece tantas vezes.',
          `Logo a moda é ${modeValue} ${ctx.unit}.`,
        ],
        resultTex: `mo = ${modeValue}`,
        pitfalls: ['Confundir a moda com a sua frequência.', 'Escolher o maior valor.'],
        tip: 'Moda é o mais frequente, não o maior. Trabalhar com o rol ajuda a contar.',
      }),
      sig: `moda-${rol.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   4. Média ponderada
   ========================================================================= */
const mediaPonderada: Gen = {
  id: 'tm-media-ponderada',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const items = rng.pick([
      [
        { label: 'Prova 1', weight: 2 },
        { label: 'Prova 2', weight: 3 },
        { label: 'Trabalho', weight: 5 },
      ],
      [
        { label: 'Prova', weight: 6 },
        { label: 'Seminário', weight: 3 },
        { label: 'Atividades', weight: 1 },
      ],
      [
        { label: '1º bimestre', weight: 2 },
        { label: '2º bimestre', weight: 3 },
        { label: '3º bimestre', weight: 5 },
      ],
    ]);
    const totalWeight = items.reduce((s, i) => s + i.weight, 0);
    let values = items.map(() => rng.int(4, 10));
    let weighted = values.reduce((s, v, i) => s + v * items[i]!.weight, 0);
    let guard = 0;
    while (weighted % totalWeight !== 0 && guard < 400) {
      values = items.map(() => rng.int(4, 10));
      weighted = values.reduce((s, v, i) => s + v * items[i]!.weight, 0);
      guard++;
    }
    const result = round(weighted / totalWeight, 2);
    const simple = round(values.reduce((s, v) => s + v, 0) / items.length, 2);
    const student = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'tm-media-ponderada',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Na escola de ${student}, a média final usa pesos diferentes: ${items.map((i) => `${i.label} (peso ${i.weight})`).join(', ')}. As notas obtidas foram ${items.map((i, k) => `${i.label}: ${values[k]}`).join(', ')}. Qual foi a média final ponderada de ${student}?`,
      figure: {
        kind: 'table',
        title: 'Avaliações, notas e pesos',
        headers: ['Avaliação', 'Nota', 'Peso'],
        rows: items.map((i, k) => [i.label, String(values[k]), String(i.weight)]),
        note: `Soma dos pesos: ${totalWeight}`,
      },
      answer: num(result, 'pontos', 2),
      distractors: [
        { value: num(simple, 'pontos', 2), why: 'Calculou a média simples, ignorando os pesos.' },
        { value: num(round(weighted / 10, 2), 'pontos', 2), why: 'Dividiu por 10 em vez da soma dos pesos.' },
        { value: num(round((weighted + totalWeight) / totalWeight, 2), 'pontos', 2), why: 'Somou a soma dos pesos ao numerador por engano.' },
        { value: num(round(weighted / (totalWeight + 1), 2), 'pontos', 2), why: 'Dividiu por um peso a mais.' },
      ],
      solution: solution({
        formulaName: 'Média aritmética ponderada',
        formulaTex: '\\bar{x} = \\frac{x_1 p_1 + x_2 p_2 + \\cdots + x_n p_n}{p_1 + p_2 + \\cdots + p_n}',
        concept:
          'Quando cada avaliação tem um peso, multiplica-se cada nota pelo seu peso, soma-se tudo e divide-se pela soma dos pesos.',
        substitutionTex: `\\bar{x} = \\frac{${items.map((i, k) => `${values[k]} \\cdot ${i.weight}`).join(' + ')}}{${totalWeight}}`,
        steps: [
          `Produtos: ${items.map((i, k) => `${values[k]} × ${i.weight} = ${values[k]! * i.weight}`).join('; ')}.`,
          `Soma dos produtos: ${weighted}.`,
          `Soma dos pesos: ${items.map((i) => i.weight).join(' + ')} = ${totalWeight}.`,
          `Média ponderada: ${weighted} ÷ ${totalWeight} = ${fmt(result, 2)}.`,
        ],
        resultTex: `\\bar{x} = ${fmt(result, 2)}`,
        pitfalls: ['Esquecer de multiplicar cada nota pelo peso.', 'Dividir pelo número de avaliações.'],
        tip: 'Monte a tabela nota × peso. A média ponderada é a soma dos produtos dividida pela soma dos pesos.',
      }),
      sig: `pond-${items.map((i) => i.weight).join(',')}|${values.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   5. Nota que falta para atingir a média
   ========================================================================= */
const notaFaltante: Gen = {
  id: 'tm-nota-faltante',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const n = rng.pick([3, 4]);
    const target = rng.pick([5, 6, 7, 8]);
    let values: number[] = [];
    let need = 0;
    for (let attempt = 0; attempt < 300; attempt++) {
      values = Array.from({ length: n - 1 }, () => rng.int(3, 10));
      need = target * n - values.reduce((s, v) => s + v, 0);
      if (need >= 0 && need <= 10) break;
    }
    const known = values.reduce((s, v) => s + v, 0);
    const student = rng.pick(NAMES);
    const draft: Draft = {
      modelId: 'tm-nota-faltante',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Para ser aprovado, um estudante precisa de média ${fmt(target, 0)} em ${n} avaliações. ${student} já obteve ${values.join(', ')}. Qual nota ${student} precisa tirar na última avaliação para atingir exatamente a média exigida?`,
      figure: {
        kind: 'table',
        title: 'Situação das avaliações',
        headers: [...values.map((_, i) => `${i + 1}ª`), `${n}ª`],
        rows: [[...values.map(String), '?']],
        note: `Média desejada: ${fmt(target, 0)} em ${n} avaliações`,
      },
      answer: num(need, 'pontos', 1),
      distractors: [
        { value: num(target, 'pontos', 1), why: 'Confundiu a média desejada com a nota que falta.' },
        { value: num(round((target * n - known) / n, 1), 'pontos', 1), why: 'Dividiu a diferença pelo número de avaliações.' },
        { value: num(round(10 - need, 1), 'pontos', 1), why: 'Calculou quanto falta para chegar a 10.' },
        { value: num(round(target * n - known + target, 1), 'pontos', 1), why: 'Somou a meta ao valor que faltava.' },
      ],
      solution: solution({
        formulaName: 'Média como equação',
        formulaTex: 'x = n \\cdot \\bar{x} - \\sum x_i',
        concept:
          'Se a média desejada é conhecida, a soma total das notas precisa ser $n \\cdot \\bar{x}$. A nota que falta é essa soma menos o que já foi obtido.',
        substitutionTex: `x = ${n} \\cdot ${target} - ${known}`,
        steps: [
          `Soma necessária: ${n} × ${fmt(target, 0)} = ${target * n}.`,
          `Soma já obtida: ${values.join(' + ')} = ${known}.`,
          `Nota que falta: ${target * n} − ${known} = ${need}.`,
          `Prova: (${values.join(', ')}, ${need}) ÷ ${n} = ${fmt((known + need) / n, 2)}.`,
        ],
        resultTex: `x = ${need}`,
        pitfalls: ['Esquecer que a nota nova entra na contagem das n avaliações.', 'Somar em vez de subtrair.'],
        tip: 'Pense sempre na soma total necessária: isso resolve qualquer problema de média faltante.',
      }),
      sig: `falt-${n}|${target}|${values.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   6. Mediana com quantidade par de dados
   ========================================================================= */
const medianaPar: Gen = {
  id: 'tm-mediana-par',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const n = rng.pick([6, 8]);
    const values = distinctList(rng, n, 20, 100);
    const sorted = [...values].sort((a, b) => a - b);
    const mid = n / 2;
    const a1 = sorted[mid - 1]!;
    const a2 = sorted[mid]!;
    const med = round((a1 + a2) / 2, 1);
    const ctx = rng.pick([
      { o: 'os tempos de leitura de textos em uma atividade', unit: 'min' },
      { o: 'as pontuações de jogadores em um torneio de xadrez', unit: 'pontos' },
      { o: 'as massas de pacotes de grãos pesados em uma balança', unit: 'g' },
    ]);
    const mean = round(values.reduce((s, v) => s + v, 0) / n, 1);
    const draft: Draft = {
      modelId: 'tm-mediana-par',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `Foram medidos ${n} valores sobre ${ctx.o}, em ${ctx.unit}: ${values.join(', ')}. Qual é a mediana dessa série?`,
      figure: {
        kind: 'table',
        title: 'Rol em ordem crescente',
        headers: sorted.map((_, i) => `${i + 1}º`),
        rows: [sorted.map(String)],
        note: `Unidade: ${ctx.unit}`,
      },
      answer: num(med, ctx.unit, 1),
      distractors: [
        { value: num(a1, ctx.unit, 1), why: 'Escolheu um dos valores centrais sem fazer a média dos dois.' },
        { value: num(a2, ctx.unit, 1), why: 'Escolheu apenas o segundo valor do centro.' },
        { value: num(mean, ctx.unit, 1), why: 'Calculou a média em vez da mediana.' },
        { value: num(round((a1 + a2) / 4, 1), ctx.unit, 1), why: 'Dividiu por 4 em vez de 2.' },
      ],
      solution: solution({
        formulaName: 'Mediana com número par de dados',
        formulaTex: '\\text{mediana} = \\frac{x_{(n/2)} + x_{(n/2 + 1)}}{2}',
        concept:
          'Com quantidade par de dados não existe um único termo central: a mediana é a média aritmética dos dois valores do meio, depois de ordenar a lista.',
        substitutionTex: `\\text{med} = \\frac{${a1} + ${a2}}{2}`,
        steps: [
          `Ordem crescente: ${sorted.join(', ')}.`,
          `Posições centrais: ${mid}º e ${mid + 1}º → ${a1} e ${a2}.`,
          `Média dos dois: (${a1} + ${a2}) ÷ 2 = ${fmt(med, 1)} ${ctx.unit}.`,
        ],
        resultTex: `${fmt(med, 1)}\\ \\text{${ctx.unit}}`,
        pitfalls: ['Não ordenar os dados.', 'Esquecer de fazer a média dos dois centrais.'],
        tip: 'Com quantidade par, a mediana pode nem aparecer no conjunto de dados.',
      }),
      sig: `medpar-${sorted.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   7. Média a partir de tabela de frequência
   ========================================================================= */
const mediaFrequencia: Gen = {
  id: 'tm-media-frequencia',
  topic: TOPIC,
  difficulty: 'intermediario',
  make(rng) {
    const xs = [1, 2, 3, 4];
    let fs = xs.map(() => rng.int(2, 9));
    let guard = 0;
    const compute = (f: number[]) => {
      const total = f.reduce((s, v) => s + v, 0);
      const products = xs.reduce((s, x, i) => s + x * f[i]!, 0);
      return { total, products };
    };
    let { total, products } = compute(fs);
    while (products % total !== 0 && guard < 400) {
      fs = xs.map(() => rng.int(2, 9));
      ({ total, products } = compute(fs));
      guard++;
    }
    const mean = round(products / total, 2);
    const ctx = rng.pick([
      { o: 'o número de irmãos declarados por estudantes de uma turma', what: 'irmãos' },
      { o: 'a quantidade de livros lidos no mês por um grupo de leitores', what: 'livros' },
      { o: 'o número de gols por partida de um time na temporada', what: 'gols' },
    ]);
    const draft: Draft = {
      modelId: 'tm-media-frequencia',
      topic: TOPIC,
      difficulty: 'intermediario',
      statement: `A tabela de frequência abaixo resume ${ctx.o}. Qual é a média de ${ctx.what} por observação nesse grupo?`,
      figure: {
        kind: 'table',
        title: `Distribuição de ${ctx.what}`,
        headers: [cap(ctx.what), 'Frequência'],
        rows: [...xs.map((x, i) => [String(x), String(fs[i])]), ['Total', String(total)]],
        note: 'Cada linha indica quantas observações apresentaram aquele valor.',
      },
      answer: num(mean, ctx.what, 2),
      distractors: [
        { value: num(round(xs.reduce((s, v) => s + v, 0) / xs.length, 2), ctx.what, 2), why: 'Fez a média dos valores sem considerar as frequências.' },
        { value: num(round(products / xs.length, 2), ctx.what, 2), why: 'Dividiu pelo número de linhas da tabela, e não pelo total de observações.' },
        { value: num(Math.max(...fs), ctx.what, 2), why: 'Confundiu a maior frequência com a média.' },
        { value: num(round((products + total) / total, 2), ctx.what, 2), why: 'Somou o total de frequências ao numerador.' },
      ],
      solution: solution({
        formulaName: 'Média com frequências',
        formulaTex: '\\bar{x} = \\frac{\\sum x_i f_i}{\\sum f_i}',
        concept:
          'Cada valor aparece várias vezes. Multiplicando o valor pela frequência e somando, reconstituímos a lista completa sem escrever todos os termos.',
        substitutionTex: `\\bar{x} = \\frac{${xs.map((x, i) => `${x} \\cdot ${fs[i]}`).join(' + ')}}{${total}}`,
        steps: [
          `Produtos: ${xs.map((x, i) => `${x} × ${fs[i]} = ${x * fs[i]!}`).join('; ')}.`,
          `Soma dos produtos: ${products}.`,
          `Total de frequências: ${fs.join(' + ')} = ${total}.`,
          `Média: ${products} ÷ ${total} = ${fmt(mean, 2)}.`,
        ],
        resultTex: `\\bar{x} = ${fmt(mean, 2)}`,
        pitfalls: ['Ignorar as frequências.', 'Somar as frequências erradas.'],
        tip: 'Tabela de frequência é uma lista longa escrita de forma compacta: multiplique para reconstituir.',
      }),
      sig: `medfreq-${ctx.what}|${fs.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   8. Entrada de um novo dado no grupo
   ========================================================================= */
const novoDado: Gen = {
  id: 'tm-novo-dado',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const n = rng.pick([4, 5, 6]);
    const ctx = rng.pick([
      { measure: 'idades', group: 'amigos', unit: 'anos', min: 12, max: 22 },
      { measure: 'alturas', group: 'jogadores de vôlei', unit: 'cm', min: 170, max: 198 },
      { measure: 'faltas', group: 'estudantes de uma turma', unit: 'faltas', min: 3, max: 15 },
      { measure: 'pontuações', group: 'jogadores de um torneio', unit: 'pontos', min: 20, max: 60 },
    ]);
    const t = rng.pick([1, 2, 3]);
    const baseMean = rng.int(ctx.min, ctx.max);
    const baseValue = baseMean + (n + 1) * t;
    const newMean = baseMean + t;
    const draft: Draft = {
      modelId: 'tm-novo-dado',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `A média de ${ctx.measure} de ${n} ${ctx.group} é ${baseMean} ${ctx.unit}. Um novo integrante, com ${baseValue} ${ctx.unit}, entra no grupo. Qual passa a ser a média das ${n + 1} pessoas?`,
      figure: {
        kind: 'table',
        title: `Média de ${ctx.measure} de ${n} ${ctx.group}`,
        headers: ['Grupo', 'Nº de pessoas', 'Média'],
        rows: [
          ['Original', String(n), String(baseMean)],
          ['Que entra', '1', String(baseValue)],
          ['Novo', String(n + 1), '?'],
        ],
      },
      answer: num(newMean, ctx.unit, 1),
      distractors: [
        { value: num(baseMean, ctx.unit, 1), why: 'Manteve a média antiga, ignorando a pessoa que entrou.' },
        { value: num(round((baseMean + baseValue) / 2, 1), ctx.unit, 1), why: 'Fez a média entre os dois valores, sem ponderar as quantidades.' },
        { value: num(newMean + n, ctx.unit, 1), why: 'Somou a quantidade de pessoas à nova média.' },
        { value: num(round((n * baseMean + baseValue) / n, 1), ctx.unit, 1), why: 'Esqueceu de contar a pessoa nova no denominador.' },
      ],
      solution: solution({
        formulaName: 'Média de um grupo ampliado',
        formulaTex: '\\bar{x}_{novo} = \\frac{n \\cdot \\bar{x} + x_{novo}}{n + 1}',
        concept:
          'A média antiga esconde uma soma: $n \\cdot \\bar{x}$. Acrescente o novo valor a essa soma e divida pelo novo número de pessoas.',
        substitutionTex: `\\bar{x} = \\frac{${n} \\cdot ${baseMean} + ${baseValue}}{${n + 1}}`,
        steps: [
          `Soma original: ${n} × ${baseMean} = ${n * baseMean}.`,
          `Nova soma: ${n * baseMean} + ${baseValue} = ${n * baseMean + baseValue}.`,
          `Nova média: ${n * baseMean + baseValue} ÷ ${n + 1} = ${fmt(newMean, 1)} ${ctx.unit}.`,
        ],
        resultTex: `\\bar{x} = ${fmt(newMean, 1)}`,
        pitfalls: ['Esquecer de recuperar a soma original.', 'Dividir pelo número antigo de pessoas.'],
        tip: 'Recupere sempre a soma total: quase todo problema de média se resolve por ela.',
      }),
      sig: `novodado-${n}|${baseMean}|${baseValue}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   9. Comparação entre duas médias
   ========================================================================= */
const duasMedias: Gen = {
  id: 'tm-duas-medias',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const n = rng.pick([4, 5]);
    const m1 = rng.int(45, 75);
    const m2 = m1 + rng.pick([-8, -5, -3, 3, 5, 8]);
    const v1 = listWithSum(rng, n, m1 * n, 20, 100);
    const v2 = listWithSum(rng, n, m2 * n, 20, 100);
    const [p1, p2] = rng.sample(NAMES, 2);
    const metric = rng.pick([
      { o: 'as pontuações em um torneio de games', unit: 'pontos', rounds: 'rodadas' },
      { o: 'as distâncias percorridas em treinos', unit: 'km', rounds: 'semanas' },
      { o: 'as vendas realizadas', unit: 'peças', rounds: 'semanas' },
    ]);
    const better = m1 > m2 ? p1 : p2;
    const diff = Math.abs(m1 - m2);
    const draft: Draft = {
      modelId: 'tm-duas-medias',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `${p1} registrou ${v1.join(', ')} e ${p2} registrou ${v2.join(', ')}, em ${metric.unit}, ao longo de ${n} ${metric.rounds}. Considerando ${metric.o}, quem teve a maior média e com quantos ${metric.unit} de diferença?`,
      figure: {
        kind: 'table',
        title: cap(metric.o),
        headers: ['Participante', ...v1.map((_, i) => `${i + 1}ª`), 'Média'],
        rows: [
          [p1, ...v1.map(String), String(m1)],
          [p2, ...v2.map(String), String(m2)],
        ],
      },
      answer: textV(`${better}, ${diff} ${metric.unit}`),
      distractors: [
        { value: textV(`${better === p1 ? p2 : p1}, ${diff} ${metric.unit}`), why: 'Comparou apenas as rodadas isoladas em vez das médias.' },
        { value: textV(`${better}, ${diff * 2} ${metric.unit}`), why: 'Somou as duas médias em vez de subtraí-las.' },
        { value: textV(`os dois empataram, 0 ${metric.unit}`), why: 'Presumiu igualdade sem calcular cada média.' },
        { value: textV(`${better === p1 ? p2 : p1}, ${diff * 2} ${metric.unit}`), why: 'Errou a pessoa e o valor da diferença.' },
      ],
      solution: solution({
        formulaName: 'Comparação de médias',
        formulaTex: '\\bar{x} = \\frac{\\sum x_i}{n}',
        concept:
          'Para comparar desempenhos com o mesmo número de rodadas, basta comparar as médias, obtidas somando os valores e dividindo pela quantidade de rodadas.',
        substitutionTex: `\\bar{x}_{${p1}} = \\frac{${v1.join(' + ')}}{${n}}, \\quad \\bar{x}_{${p2}} = \\frac{${v2.join(' + ')}}{${n}}`,
        steps: [
          `Média de ${p1}: ${v1.reduce((s, v) => s + v, 0)} ÷ ${n} = ${m1}.`,
          `Média de ${p2}: ${v2.reduce((s, v) => s + v, 0)} ÷ ${n} = ${m2}.`,
          `Diferença: ${Math.max(m1, m2)} − ${Math.min(m1, m2)} = ${diff}.`,
          `Melhor desempenho: ${better}.`,
        ],
        resultTex: `${better}, \\ ${diff}\\ \\text{${metric.unit}}`,
        pitfalls: ['Comparar apenas a última rodada.', 'Errar o sentido da diferença.'],
        tip: 'Com o mesmo número de rodadas, quem tem maior soma também tem maior média.',
      }),
      sig: `duas-${n}|${v1.join(',')}|${v2.join(',')}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   10. Média, mediana e moda juntas
   ========================================================================= */
const tresMedidas: Gen = {
  id: 'tm-tres-medidas',
  topic: TOPIC,
  difficulty: 'dificil',
  make(rng) {
    const modeValue = rng.int(2, 9);
    const others = distinctList(rng, 4, 0, 10).filter((v) => v !== modeValue);
    const values = rng.shuffle([modeValue, modeValue, modeValue, ...others]);
    const sorted = [...values].sort((a, b) => a - b);
    const n = values.length;
    const sum = values.reduce((s, v) => s + v, 0);
    const mean = round(sum / n, 1);
    const med = median(values);
    const mo = modes(values).values[0] ?? modeValue;
    const ctx = rng.pick([
      { o: 'as notas de um grupo de amigos em uma prova', unit: 'pontos' },
      { o: 'o número de faltas de estudantes em um mês', unit: 'faltas' },
    ]);
    const draft: Draft = {
      modelId: 'tm-tres-medidas',
      topic: TOPIC,
      difficulty: 'dificil',
      statement: `Os dados coletados sobre ${ctx.o} foram: ${values.join(', ')}. Quais são, corretaamente e nessa ordem, a média, a mediana e a moda desse conjunto?`,
      figure: {
        kind: 'table',
        title: 'Rol em ordem crescente',
        headers: sorted.map((_, i) => `${i + 1}º`),
        rows: [sorted.map(String)],
        note: `Total de dados: ${n}`,
      },
      answer: textV(`média ${fmt(mean, 1)}, mediana ${fmt(med, 1)}, moda ${mo}`),
      distractors: [
        { value: textV(`média ${fmt(med, 1)}, mediana ${fmt(mean, 1)}, moda ${mo}`), why: 'Trocou média com mediana, o erro mais comum nesse tipo de questão.' },
        { value: textV(`média ${fmt(mean, 1)}, mediana ${mo}, moda ${fmt(med, 1)}`), why: 'Confundiu moda com o valor central do rol.' },
        { value: textV(`média ${sum}, mediana ${fmt(med, 1)}, moda ${mo}`), why: 'Apresentou a soma das notas no lugar da média.' },
        { value: textV(`média ${fmt(mean, 1)}, mediana ${fmt(med, 1)}, moda ${n}`), why: 'Usou a quantidade de dados como moda.' },
      ],
      solution: solution({
        formulaName: 'As três medidas de tendência central',
        formulaTex: '\\bar{x} = \\frac{\\sum x_i}{n}, \\quad \\text{med} = x_{central}, \\quad \\text{mo} = \\text{mais frequente}',
        concept:
          'Cada medida resume o conjunto de um jeito: a média usa todos os valores, a mediana depende da posição no rol e a moda depende apenas da frequência.',
        substitutionTex: `\\bar{x} = \\frac{${sum}}{${n}}, \\quad \\text{med} = ${fmt(med, 1)}, \\quad \\text{mo} = ${mo}`,
        steps: [
          `Soma ${sum} ÷ ${n} ${n === 7 ? 'dados' : 'dados'} = ${fmt(mean, 1)} de média.`,
          `Rol: ${sorted.join(', ')} → termo central = ${fmt(med, 1)}.`,
          `${mo} aparece 3 vezes e é o valor mais frequente.`,
          'Repare que as três medidas podem dar números diferentes: cada uma conta uma história.',
        ],
        resultTex: `\\bar{x} = ${fmt(mean, 1)}, \\ \\text{med} = ${fmt(med, 1)}, \\ \\text{mo} = ${mo}`,
        pitfalls: ['Confundir as três definições.', 'Não ordenar para achar a mediana.'],
        tip: 'Média faz conta, mediana faz ordenação, moda faz contagem.',
      }),
      sig: `tres-${sorted.join(',')}|${mo}`,
    };
    return finalize(rng, draft);
  },
};

/* =========================================================================
   11. Interpretação da média
   ========================================================================= */
const interpretar: Gen = {
  id: 'tm-interpretar-media',
  topic: TOPIC,
  difficulty: 'facil',
  make(rng) {
    const n = rng.int(4, 6);
    const mean = rng.int(14, 42);
    const ctx = rng.pick([
      { o: `a média de idades de ${n} estudantes é ${mean} anos`, unit: 'anos' },
      { o: `a média de tempo de leitura de ${n} textos foi ${mean} minutos`, unit: 'minutos' },
      { o: `a média de massa de ${n} pacotes é ${mean} gramas`, unit: 'gramas' },
    ]);
    const draft: Draft = {
      modelId: 'tm-interpretar-media',
      topic: TOPIC,
      difficulty: 'facil',
      statement: `Em um grupo, ${ctx.o}. Sobre essa informação, é correto afirmar que:`,
      answer: textV(`a soma de todos os valores é ${mean * n} ${ctx.unit} e nenhum dado precisa ser igual a ${mean}`),
      distractors: [
        { value: textV(`obrigatoriamente algum elemento do grupo tem exatamente ${mean} ${ctx.unit}`), why: 'A média é um valor de referência e não precisa coincidir com nenhum dado.' },
        { value: textV(`todos os valores são muito próximos de ${mean} ${ctx.unit}`), why: 'Valores muito distantes podem coexistir com uma média intermediária.' },
        { value: textV(`metade dos elementos tem mais de ${mean} ${ctx.unit}`), why: 'Essa ideia pertence à mediana, não à média.' },
        { value: textV(`a soma dos valores é ${mean} ${ctx.unit}`), why: `A soma é ${mean} × ${n} = ${mean * n} ${ctx.unit}.` },
      ],
      solution: solution({
        formulaName: 'Significado da média',
        formulaTex: '\\bar{x} = \\frac{\\sum x_i}{n} \\Rightarrow \\sum x_i = n \\cdot \\bar{x}',
        concept:
          'A média é o valor que cada elemento teria se todos os valores fossem repartidos igualmente. Ela não precisa existir dentro do conjunto.',
        substitutionTex: `\\sum x_i = ${n} \\cdot ${mean}`,
        steps: [
          `Conhecendo $\\bar{x} = ${mean}$ e $n = ${n}$, a soma dos dados é ${n * mean}.`,
          'Nada garante que algum elemento tenha exatamente esse valor.',
          'Também não se pode afirmar que metade está acima da média: isso descreve a mediana.',
        ],
        resultTex: `\\sum x_i = ${n * mean}`,
        pitfalls: ['Achar que a média é um dado observado.', 'Confundir média com mediana.'],
        tip: 'Pense na média como dividir igualmente: ela é um resumo, não um registro.',
      }),
      sig: `interp-${ctx.o}|${mean}`,
    };
    return finalize(rng, draft);
  },
};

export const centralGens: Gen[] = [
  mediaSimples,
  medianaImpar,
  moda,
  mediaPonderada,
  notaFaltante,
  medianaPar,
  mediaFrequencia,
  novoDado,
  duasMedias,
  tresMedidas,
  interpretar,
];
