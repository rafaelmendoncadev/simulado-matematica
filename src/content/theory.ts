import type { Figure, TopicId } from '../types';

export interface Formula {
  name: string;
  tex: string;
  when: string;
}

export interface Example {
  title: string;
  statement: string;
  steps: string[];
  answer: string;
}

export interface TheorySection {
  topic: TopicId;
  lead: string;
  keyPoints: { title: string; text: string }[];
  formulas: Formula[];
  figures: { caption: string; figure: Figure }[];
  examples: Example[];
  mistakes: string[];
  tip: string;
}

export const THEORY: TheorySection[] = [
  {
    topic: 'prismas-cilindros',
    lead: 'Prismas e cilindros são sólidos com duas bases congruentes e paralelas. Em ambos, o volume nasce da mesma ideia: área da base vezes a altura.',
    keyPoints: [
      {
        title: 'Prisma',
        text: 'Sólido com duas bases poligonais iguais e paralelas ligadas por faces laterais. No prisma reto as faces laterais são retângulos; no prisma regular a base é um polígono regular.',
      },
      {
        title: 'Cilindro reto',
        text: 'Duas bases circulares congruentes e paralelas, com geratrizes perpendiculares às bases. A planificação da parte curva é um retângulo de largura $2\\pi r$.',
      },
      {
        title: 'Planificação',
        text: 'Abrir o sólido no plano. Serve para calcular áreas: cada face vira uma figura plana cujas medidas aparecem no enunciado.',
      },
      {
        title: 'Unidades e capacidade',
        text: '$1\\,000\\ \\text{cm}^3 = 1\\ \\text{L}$, $1\\ \\text{dm}^3 = 1\\ \\text{L}$ e $1\\ \\text{m}^3 = 1\\,000\\ \\text{L}$.',
      },
    ],
    formulas: [
      { name: 'Volume do prisma', tex: 'V = A_b \\cdot h', when: 'Qualquer prisma: calcule a área da base e multiplique pela altura.' },
      { name: 'Paralelepípedo', tex: 'V = a \\cdot b \\cdot c, \\quad A_t = 2(ab + ac + bc)', when: 'Prisma retangular com comprimento, largura e altura.' },
      { name: 'Área lateral do prisma reto', tex: 'A_l = P_{base} \\cdot h', when: 'Somente as faces laterais, sem as bases.' },
      { name: 'Área da base do cilindro', tex: 'A_b = \\pi r^2', when: 'Círculo da base ou da tampa.' },
      { name: 'Área lateral do cilindro', tex: 'A_l = 2\\pi r h', when: 'Rótulo de lata, tubo, chaminé, superfície curva.' },
      { name: 'Área total do cilindro', tex: 'A_t = 2\\pi r (r + h)', when: 'Peça fechada, com as duas tampas.' },
      { name: 'Volume do cilindro', tex: 'V = \\pi r^2 h', when: 'Capacidade de latas, tambores, reservatórios.' },
    ],
    figures: [
      {
        caption: 'Prisma retangular: três dimensões diferentes participam do volume.',
        figure: { kind: 'solid', solid: 'prisma-retangular', dims: { a: '8 cm', b: '5 cm', c: '4 cm' } },
      },
      {
        caption: 'Cilindro reto: a base é um círculo e a lateral abre em retângulo.',
        figure: { kind: 'solid', solid: 'cilindro', dims: { r: '4 cm', h: '10 cm' } },
      },
      {
        caption: 'Prisma hexagonal regular: a área da base vem do apótema.',
        figure: { kind: 'solid', solid: 'prisma-hexagonal', dims: { a: '4 cm', ap: '3 cm', c: '10 cm' } },
      },
    ],
    examples: [
      {
        title: 'Aquário em litros',
        statement: 'Um aquário retangular mede 50 cm de comprimento, 30 cm de largura e 40 cm de altura. Quantos litros de água cabem quando cheio?',
        steps: [
          'Volume: $V = 50 \\cdot 30 \\cdot 40 = 60\\,000\\ \\text{cm}^3$.',
          'Conversão: $60\\,000 \\div 1\\,000 = 60$ litros.',
        ],
        answer: '60 litros',
      },
      {
        title: 'Chapa para fabricar uma lata',
        statement: 'Uma lata cilíndrica fechada tem raio 4 cm e altura 10 cm. Usando $\\pi = 3{,}14$, qual a área de chapa necessária?',
        steps: [
          'Fórmula da área total: $A_t = 2\\pi r (r + h)$.',
          'Substituindo: $A_t = 2 \\cdot 3{,}14 \\cdot 4 \\cdot (4 + 10)$.',
          '$A_t = 25{,}12 \\cdot 14 = 351{,}68\\ \\text{cm}^2$.',
        ],
        answer: '351,68 cm²',
      },
      {
        title: 'Volume de um cilindro em função de π',
        statement: 'Um tambor tem raio 3 dm e altura 10 dm. Qual é o volume em função de π e em litros?',
        steps: ['$V = \\pi r^2 h = \\pi \\cdot 3^2 \\cdot 10 = 90\\pi\\ \\text{dm}^3$.', 'Como $1\\ \\text{dm}^3 = 1\\ \\text{L}$, a capacidade é $90\\pi$ litros.'],
        answer: '$90\\pi$ dm³ (cerca de 282,6 L)',
      },
    ],
    mistakes: [
      'Usar o diâmetro no lugar do raio: o volume fica 4 vezes maior.',
      'Chamar de área total uma caixa sem tampa: a face aberta não entra na conta.',
      'Somar em vez de multiplicar as dimensões do prisma.',
      'Esquecer o quadrado no raio, escrevendo $\\pi r h$ em vez de $\\pi r^2 h$.',
    ],
    tip: 'Pergunte-se primeiro o que o problema pede: quantidade de material é área, quantidade de espaço é volume.',
  },

  {
    topic: 'piramides-cones',
    lead: 'Pirâmides e cones têm um ápice e uma única base. Por isso os dois ocupam exatamente um terço do prisma e do cilindro de mesma base e altura.',
    keyPoints: [
      {
        title: 'Pirâmide',
        text: 'Base poligonal e faces laterais triangulares que se encontram no ápice. Na pirâmide regular a base é um polígono regular e o ápice está acima do centro da base.',
      },
      {
        title: 'Altura e apótema',
        text: 'A altura é o segmento do ápice perpendicular à base. O apótema da face é a altura de cada triângulo lateral, e por isso é maior que a altura.',
      },
      {
        title: 'Cone reto',
        text: 'Base circular e ápice acima do centro. A geratriz $g$ liga o ápice à borda da base e é a hipotenusa do triângulo formado com o raio e a altura.',
      },
      {
        title: 'Elementos',
        text: 'Pirâmide de base n-gonal tem $n+1$ faces, $n+1$ vértices e $2n$ arestas.',
      },
    ],
    formulas: [
      { name: 'Volume da pirâmide', tex: 'V = \\frac{A_b \\cdot h}{3}', when: 'Pirâmide qualquer, com a altura medida até o ápice.' },
      { name: 'Área lateral da pirâmide regular', tex: 'A_l = \\frac{P_{base} \\cdot ap}{2}', when: 'Faces triangulares: semiperímetro vezes apótema.' },
      { name: 'Relação do apótema', tex: 'ap^2 = h^2 + \\left(\\frac{\\ell}{2}\\right)^2', when: 'Pirâmide quadrangular regular: apótema, altura e metade da aresta.' },
      { name: 'Geratriz do cone', tex: 'g = \\sqrt{r^2 + h^2}', when: 'Cone reto, sempre que o enunciado der raio e altura.' },
      { name: 'Área lateral do cone', tex: 'A_l = \\pi r g', when: 'Chapéu, funil, casquinha sem a base.' },
      { name: 'Área total do cone', tex: 'A_t = \\pi r (r + g)', when: 'Cone fechado, contando a base circular.' },
      { name: 'Volume do cone', tex: 'V = \\frac{\\pi r^2 h}{3}', when: 'Monte de areia, copo cônico, sorvete.' },
    ],
    figures: [
      {
        caption: 'Pirâmide quadrangular regular: apótema na face, altura no miolo.',
        figure: { kind: 'solid', solid: 'piramide', dims: { a: '10 cm', ap: '13 cm', h: '12 cm' } },
      },
      {
        caption: 'Cone reto: raio, altura e geratriz formam um triângulo retângulo.',
        figure: { kind: 'solid', solid: 'cone', dims: { r: '3 cm', h: '4 cm', g: '5 cm' } },
      },
    ],
    examples: [
      {
        title: 'Casquinha de sorvete',
        statement: 'Uma casquinha cônica tem raio 3 cm e altura 4 cm. Calcule a geratriz, a área lateral e o volume, usando $\\pi = 3{,}14$.',
        steps: [
          'Geratriz: $g = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$ cm.',
          'Área lateral: $A_l = \\pi \\cdot 3 \\cdot 5 = 15\\pi = 47{,}1\\ \\text{cm}^2$.',
          'Volume: $V = \\frac{\\pi \\cdot 3^2 \\cdot 4}{3} = 12\\pi = 37{,}68\\ \\text{cm}^3$.',
        ],
        answer: 'g = 5 cm, Al = 47,1 cm², V = 37,68 cm³',
      },
      {
        title: 'Pirâmide a partir do apótema',
        statement: 'Uma pirâmide quadrangular regular tem aresta da base de 10 cm e apótema da face de 13 cm. Qual é o volume?',
        steps: [
          'Altura: $h = \\sqrt{13^2 - 5^2} = \\sqrt{169 - 25} = \\sqrt{144} = 12$ cm.',
          'Área da base: $A_b = 10^2 = 100\\ \\text{cm}^2$.',
          'Volume: $V = \\frac{100 \\cdot 12}{3} = 400\\ \\text{cm}^3$.',
        ],
        answer: '400 cm³',
      },
      {
        title: 'Cone e cilindro correspondentes',
        statement: 'Um cilindro tem volume 90 cm³. Qual é o volume de um cone com a mesma base e a mesma altura?',
        steps: ['O cone vale um terço do cilindro.', '$V = 90 \\div 3 = 30\\ \\text{cm}^3$.'],
        answer: '30 cm³',
      },
    ],
    mistakes: [
      'Usar a geratriz no lugar da altura no volume do cone.',
      'Esquecer o terço, tratando a pirâmide como prisma.',
      'Confundir apótema da face com apótema da base.',
      'Somar as bases quando a peça é aberta (chapéu, funil, tenda).',
    ],
    tip: 'Em pirâmide e cone, desenhe o triângulo retângulo interno: ele resolve geratriz, apótema e altura.',
  },

  {
    topic: 'troncos',
    lead: 'O tronco é o que sobra de um cone ou de uma pirâmide depois de um corte paralelo à base. As duas bases são semelhantes, e a semelhança resolve quase tudo.',
    keyPoints: [
      {
        title: 'Como o tronco aparece',
        text: 'Um plano paralelo à base corta o sólido em duas partes: um sólido menor, semelhante ao original, e o tronco.',
      },
      {
        title: 'Razão de semelhança',
        text: 'Se a razão linear é $k$, as áreas se multiplicam por $k^2$ e os volumes por $k^3$. Corte na metade da altura: a parte de cima vale $1/8$ e o tronco vale $7/8$.',
      },
      {
        title: 'Elementos do tronco',
        text: 'Duas bases paralelas (raios ou arestas diferentes), a altura entre elas e a geratriz ou apótema da face inclinada.',
      },
    ],
    formulas: [
      { name: 'Volume do tronco de cone', tex: 'V = \\frac{\\pi h}{3}(R^2 + Rr + r^2)', when: 'Balde, cúpula, copo com lateral inclinada.' },
      { name: 'Área lateral do tronco de cone', tex: 'A_l = \\pi (R + r) g', when: 'Superfície curva do balde, sem as bases.' },
      { name: 'Área total do tronco de cone', tex: 'A_t = \\pi (R + r) g + \\pi R^2 + \\pi r^2', when: 'Peça fechada com fundo e boca.' },
      { name: 'Volume do tronco de pirâmide', tex: 'V = \\frac{h}{3}\\left(B + b + \\sqrt{B \\cdot b}\\right)', when: 'Blocos, muros e bases quadradas.' },
      { name: 'Semelhança no corte', tex: '\\frac{V_{menor}}{V_{maior}} = k^3, \\quad k = \\frac{h_{menor}}{h_{maior}}', when: 'Qualquer corte paralelo à base.' },
    ],
    figures: [
      {
        caption: 'Tronco de cone: base maior $R$, base menor $r$, geratriz $g$.',
        figure: { kind: 'solid', solid: 'tronco-cone', dims: { R: '9 cm', r: '6 cm', h: '5 cm' } },
      },
      {
        caption: 'Tronco de pirâmide de bases quadradas.',
        figure: { kind: 'solid', solid: 'tronco-piramide', dims: { A: '9 cm', a: '6 cm', h: '6 cm' } },
      },
    ],
    examples: [
      {
        title: 'Volume do balde',
        statement: 'Um balde tem raio da boca de 9 cm, raio do fundo de 6 cm e altura de 5 cm. Adote $\\pi = 3{,}14$.',
        steps: [
          'Trinômio: $R^2 + Rr + r^2 = 81 + 54 + 36 = 171$.',
          'Volume: $V = \\frac{3{,}14 \\cdot 5 \\cdot 171}{3} = 285\\pi = 894{,}9\\ \\text{cm}^3$.',
          'Em litros: cerca de 0,9 L.',
        ],
        answer: '894,9 cm³',
      },
      {
        title: 'Tronco de pirâmide',
        statement: 'Um bloco tem bases quadradas de 9 cm e 6 cm de aresta, com 6 cm de altura.',
        steps: [
          '$B = 81$, $b = 36$ e $\\sqrt{Bb} = 9 \\cdot 6 = 54$.',
          'Soma: $81 + 36 + 54 = 171$.',
          '$V = \\frac{6 \\cdot 171}{3} = 342\\ \\text{cm}^3$.',
        ],
        answer: '342 cm³',
      },
      {
        title: 'Corte na metade da altura',
        statement: 'Um cone de 640 cm³ é cortado na metade da altura. Quanto vale o tronco que resta?',
        steps: ['A parte de cima vale $(1/2)^3 = 1/8$ do total: $640 \\div 8 = 80$.', 'Tronco: $640 - 80 = 560\\ \\text{cm}^3$.'],
        answer: '560 cm³',
      },
    ],
    mistakes: [
      'Esquecer o termo do meio ($Rr$ ou $\\sqrt{Bb}$).',
      'Achar que cortar na metade da altura divide o volume ao meio.',
      'Trocar altura do tronco pela geratriz na área lateral.',
      'Confundir tronco de pirâmide com prisma de duas bases.',
    ],
    tip: 'Sempre identifique $R$ e $r$ na figura antes de copiar a fórmula: inverter os raios não muda o resultado, mas esquecer um deles muda.',
  },

  {
    topic: 'graficos-tabelas',
    lead: 'Gráficos são contas disfarçadas. O primeiro passo é ler título, eixo e unidade; o segundo é transformar o que está desenhado em números.',
    keyPoints: [
      {
        title: 'Barras e colunas',
        text: 'Comparar categorias. Barras horizontais funcionam bem para rótulos longos; colunas para poucas categorias. A leitura é o comprimento de cada barra.',
      },
      {
        title: 'Linhas',
        text: 'Mostrar evolução no tempo. Interesse-se pela inclinação: ela indica o crescimento entre dois pontos.',
      },
      {
        title: 'Setores',
        text: 'Partes de um todo. O círculo inteiro vale 100% e 360°, então cada setor é uma fatia proporcional.',
      },
      {
        title: 'Tabela de frequência',
        text: 'Frequência absoluta $f$ é quantas vezes o valor aparece; a relativa é $f/N$; a soma das absolutas é o total de dados.',
      },
    ],
    formulas: [
      { name: 'Porcentagem', tex: 'p = \\frac{f}{N} \\cdot 100\\%', when: 'Frequência relativa, participação de uma categoria.' },
      { name: 'Ângulo do setor', tex: '\\theta = \\frac{f}{N} \\cdot 360^\\circ', when: 'Gráfico de setores.' },
      { name: 'Variação', tex: '\\Delta = V_{final} - V_{inicial}', when: 'Aumentos e quedas em gráficos de linhas.' },
      { name: 'Total a partir da porcentagem', tex: 'f = \\frac{p}{100} \\cdot N', when: 'Quando a tabela traz o percentual e falta o número.' },
    ],
    figures: [
      {
        caption: 'Tabela de frequência: o Total é a soma das frequências.',
        figure: {
          kind: 'table',
          title: 'Esporte preferido de 30 alunos',
          headers: ['Esporte', 'Frequência', 'Frequência relativa'],
          rows: [
            ['Futebol', '12', '40%'],
            ['Vôlei', '8', '26,7%'],
            ['Basquete', '6', '20%'],
            ['Natação', '4', '13,3%'],
            ['Total', '30', '100%'],
          ],
        },
      },
      {
        caption: 'Gráfico de setores do mesmo dado: cada fatia é uma porcentagem de 360°.',
        figure: {
          kind: 'pie',
          title: 'Esporte preferido de 30 alunos',
          unit: 'alunos',
          data: [
            { label: 'Futebol', value: 12, extra: '40%' },
            { label: 'Vôlei', value: 8, extra: '26,7%' },
            { label: 'Basquete', value: 6, extra: '20%' },
            { label: 'Natação', value: 4, extra: '13,3%' },
          ],
        },
      },
      {
        caption: 'Gráfico de linhas: a subida entre dois meses é a variação.',
        figure: {
          kind: 'line',
          title: 'Leituras por mês em uma turma',
          unit: 'livros',
          data: [
            { label: 'Mar', value: 14 },
            { label: 'Abr', value: 20 },
            { label: 'Mai', value: 18 },
            { label: 'Jun', value: 27 },
          ],
        },
      },
    ],
    examples: [
      {
        title: 'Da porcentagem ao número',
        statement: 'Em uma pesquisa com 30 alunos, 40% preferem futebol. Quantos alunos são?',
        steps: ['$f = \\frac{40}{100} \\cdot 30 = 12$.', 'Confira: $12 \\div 30 = 0{,}4 = 40\\%$.'],
        answer: '12 alunos',
      },
      {
        title: 'Ângulo de um setor',
        statement: 'O setor de vôlei representa 26,7% de um gráfico de setores. Qual é o ângulo aproximado?',
        steps: ['$\\theta = 0{,}267 \\cdot 360^\\circ \\approx 96^\\circ$.'],
        answer: 'cerca de 96°',
      },
      {
        title: 'Leitura de dupla entrada',
        statement: 'Em uma tabela, a linha “Meninas” tem total 22 e as células conhecidas são 8 e 6. Quanto vale a célula apagada?',
        steps: ['$x = 22 - (8 + 6) = 8$.'],
        answer: '8 alunos',
      },
    ],
    mistakes: [
      'Comparar quantidades de gráficos com totais diferentes sem converter em porcentagem.',
      'Confundir frequência absoluta com frequência relativa.',
      'Somar a linha do Total junto com as categorias.',
      'Ler o maior valor quando a pergunta é sobre o maior crescimento.',
    ],
    tip: 'Transcreva os dados do gráfico para uma lista antes de calcular. Erro de leitura cai muito.',
  },

  {
    topic: 'tendencia-central',
    lead: 'Média, mediana e moda resumem um conjunto de dados em um número só. Cada uma conta uma história diferente, e a questão costuma cobrar justamente a diferença.',
    keyPoints: [
      {
        title: 'Média aritmética simples',
        text: 'Soma dos valores dividida pela quantidade. Usa todos os dados, por isso é sensível a valores extremos.',
      },
      {
        title: 'Média ponderada',
        text: 'Cada valor tem um peso. Multiplique valor pelo peso, some e divida pela soma dos pesos.',
      },
      {
        title: 'Mediana',
        text: 'Valor central do rol. Com quantidade par, é a média dos dois termos do meio. Não é afetada por extremos.',
      },
      {
        title: 'Moda',
        text: 'O valor mais frequente. Pode não existir (todos diferentes) ou haver mais de uma (bimodal).',
      },
    ],
    formulas: [
      { name: 'Média simples', tex: '\\bar{x} = \\frac{x_1 + x_2 + \\cdots + x_n}{n}', when: 'Notas, temperaturas, quantidades em geral.' },
      { name: 'Média ponderada', tex: '\\bar{x} = \\frac{\\sum x_i p_i}{\\sum p_i}', when: 'Avaliações com pesos diferentes.' },
      { name: 'Média com frequências', tex: '\\bar{x} = \\frac{\\sum x_i f_i}{\\sum f_i}', when: 'Dados apresentados em tabela de frequência.' },
      { name: 'Mediana (n ímpar)', tex: 'med = x_{(n+1)/2}', when: 'Depois de ordenar o rol.' },
      { name: 'Mediana (n par)', tex: 'med = \\frac{x_{n/2} + x_{n/2 + 1}}{2}', when: 'Dois termos centrais.' },
      { name: 'Nota que falta', tex: 'x = n \\cdot \\bar{x} - \\sum x_i', when: 'Descobrir quanto tirar para atingir a média.' },
    ],
    figures: [
      {
        caption: 'Exemplo real: média ponderada com pesos diferentes.',
        figure: {
          kind: 'table',
          title: 'Avaliações de um bimestre',
          headers: ['Avaliação', 'Nota', 'Peso'],
          rows: [
            ['Prova 1', '6', '2'],
            ['Prova 2', '7', '3'],
            ['Trabalho', '9', '5'],
            ['Média ponderada', '7,8', '10'],
          ],
        },
      },
      {
        caption: 'Rol ordenado: a posição central define a mediana.',
        figure: {
          kind: 'table',
          title: 'Rol das notas de um grupo',
          headers: ['1º', '2º', '3º', '4º', '5º', '6º'],
          rows: [['4', '6', '7', '9', '10', '12']],
          note: 'Quantidade par: mediana = (7 + 9) ÷ 2 = 8.',
        },
      },
    ],
    examples: [
      {
        title: 'Média simples',
        statement: 'As notas de um aluno foram 5, 7, 8, 6 e 9. Qual é a média?',
        steps: ['Soma: $5 + 7 + 8 + 6 + 9 = 35$.', 'Divisão: $35 \\div 5 = 7$.'],
        answer: '7',
      },
      {
        title: 'Média ponderada',
        statement: 'Com pesos 2, 3 e 5 e notas 6, 7 e 9, qual é a média final?',
        steps: [
          'Produtos: $6 \\cdot 2 + 7 \\cdot 3 + 9 \\cdot 5 = 12 + 21 + 45 = 78$.',
          'Soma dos pesos: $2 + 3 + 5 = 10$.',
          'Média: $78 \\div 10 = 7{,}8$.',
        ],
        answer: '7,8',
      },
      {
        title: 'Mediana e moda',
        statement: 'Na série 4, 6, 7, 9, 10, 12, qual é a mediana? E se a série for 2, 3, 3, 5, 7?',
        steps: [
          'Primeira série ordenada: 4, 6, 7, 9, 10, 12, com quantidade par de termos.',
          'Mediana: $(7 + 9) \\div 2 = 8$.',
          'Segunda série: 2, 3, 3, 5, 7 tem cinco valores, então o termo central é o 3º, que vale 3.',
          'Na segunda série a moda também é 3, o único valor que se repete.',
        ],
        answer: 'mediana 8 na primeira; mediana 3 e moda 3 na segunda',
      },
      {
        title: 'Quanto falta para a média',
        statement: 'Um aluno tem 4, 5 e 7 e precisa de média 6 em quatro provas. Quanto precisa tirar?',
        steps: ['Soma necessária: $4 \\times 6 = 24$.', 'Já tem: $4 + 5 + 7 = 16$.', 'Falta: $24 - 16 = 8$.'],
        answer: '8',
      },
    ],
    mistakes: [
      'Esquecer de ordenar antes de achar a mediana.',
      'Dizer que a média é um valor que aparece no conjunto.',
      'Confundir a moda com o número de vezes que ela aparece.',
      'Dividir pela quantidade errada quando um dado novo entra no grupo.',
    ],
    tip: 'Média faz conta, mediana faz ordenação, moda faz contagem.',
  },
];
