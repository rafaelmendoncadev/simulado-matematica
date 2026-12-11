/* =========================================================================
   Contratos de dados do simulado
   ========================================================================= */

export type TopicId =
  | 'prismas-cilindros'
  | 'piramides-cones'
  | 'troncos'
  | 'graficos-tabelas'
  | 'tendencia-central';

export type Difficulty = 'facil' | 'intermediario' | 'dificil';
export type Mode = Difficulty | 'misto';

export interface TopicInfo {
  id: TopicId;
  label: string;
  short: string;
  group: 'Geometria espacial' | 'Estatística';
  blurb: string;
}

export const TOPICS: TopicInfo[] = [
  {
    id: 'prismas-cilindros',
    label: 'Prismas e cilindros',
    short: 'Prismas e cilindros',
    group: 'Geometria espacial',
    blurb: 'Classificação, área da base, área lateral, área total, volume, planificação e contextos.',
  },
  {
    id: 'piramides-cones',
    label: 'Pirâmides e cones',
    short: 'Pirâmides e cones',
    group: 'Geometria espacial',
    blurb: 'Elementos, altura, apótema, geratriz, áreas e volume com aplicações práticas.',
  },
  {
    id: 'troncos',
    label: 'Troncos de pirâmide e cone',
    short: 'Troncos',
    group: 'Geometria espacial',
    blurb: 'Bases maior e menor, área lateral, volume e semelhança geométrica.',
  },
  {
    id: 'graficos-tabelas',
    label: 'Análise de gráficos e tabelas',
    short: 'Gráficos e tabelas',
    group: 'Estatística',
    blurb: 'Barras, colunas, setores, linhas, tabelas de frequência, porcentagens e comparação.',
  },
  {
    id: 'tendencia-central',
    label: 'Medidas de tendência central',
    short: 'Tendência central',
    group: 'Estatística',
    blurb: 'Média simples e ponderada, mediana, moda e interpretação dos resultados.',
  },
];

export const TOPIC_BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  facil: 'Fácil',
  intermediario: 'Intermediário',
  dificil: 'Difícil',
};

/* -------------------------------------------------------------------------
   Valores numéricos e alternativas
   ------------------------------------------------------------------------- */

/** Um valor de resposta: número decimal, múltiplo exato de π, fração de π, dinheiro ou texto. */
export type Value =
  | { t: 'num'; v: number; unit?: string; dec?: number }
  | { t: 'pi'; k: number; unit?: string; dec?: number }
  | { t: 'frac'; n: number; d: number; unit?: string }
  | { t: 'money'; v: number }
  | { t: 'text'; s: string };

export interface QuestionOption {
  letter: string;
  label: string;
  value: Value;
  correct: boolean;
  /** Por que um aluno chegaria a esta alternativa errada. */
  why?: string;
}

/* -------------------------------------------------------------------------
   Figuras (SVG dinâmico)
   ------------------------------------------------------------------------- */

export type SolidKind =
  | 'prisma-retangular'
  | 'prisma-triangular'
  | 'prisma-hexagonal'
  | 'cilindro'
  | 'piramide'
  | 'cone'
  | 'tronco-cone'
  | 'tronco-piramide';

/** Chaves de medida aceitas pelo desenhista de sólidos. */
export type DimKey = 'a' | 'b' | 'c' | 'A' | 'l' | 'r' | 'R' | 'd' | 'h' | 'g' | 'ap' | 'hf';

export interface SolidFigure {
  kind: 'solid';
  solid: SolidKind;
  /** Rótulos de cada medida visível na figura, sempre iguais ao enunciado. */
  dims: Partial<Record<DimKey, string>>;
  /** Observação escrita abaixo da figura (ex.: "base hexagonal regular"). */
  note?: string;
}

export interface ChartDatum {
  label: string;
  value: number;
  /** Texto extra mostrado na tabela/legenda quando houver. */
  extra?: string;
}

export interface ChartFigure {
  kind: 'bar' | 'column' | 'line' | 'pie';
  title: string;
  data: ChartDatum[];
  unit?: string;
  /** Intervalo horizontal (ex.: dias da semana) para gráficos de linha. */
  xTitle?: string;
  yTitle?: string;
  /** Índice destacado no gráfico. */
  highlight?: number;
}

export interface TableFigure {
  kind: 'table';
  title: string;
  headers: string[];
  rows: string[][];
  note?: string;
  highlightRow?: number;
}

export type Figure = SolidFigure | ChartFigure | TableFigure;

/* -------------------------------------------------------------------------
   Questão e resolução
   ------------------------------------------------------------------------- */

export interface SolutionStep {
  /** Texto da etapa (aceita $...$ para matemática inline). */
  text: string;
}

export interface Solution {
  /** Nome da fórmula principal, em linguagem corrente. */
  formulaName: string;
  /** Fórmula principal em LaTeX. */
  formulaTex: string;
  /** Explicação didática do conceito envolvido. */
  concept: string;
  /** Substituição dos valores na fórmula, em LaTeX. */
  substitutionTex: string;
  /** Resolução passo a passo. */
  steps: SolutionStep[];
  /** Resultado final em LaTeX. */
  resultTex: string;
  /** Conceitos/erros que o aluno costuma cometer aqui. */
  pitfalls: string[];
  /** Dica para questões semelhantes. */
  tip: string;
}

export interface Question {
  id: string;
  /** Identidade do modelo + parâmetros: impede repetição entre simulados. */
  signature: string;
  modelId: string;
  topic: TopicId;
  difficulty: Difficulty;
  /** Enunciado; partes matemáticas entre $...$. */
  statement: string;
  figure?: Figure;
  options: QuestionOption[];
  solution: Solution;
}

/* -------------------------------------------------------------------------
   Registro de simulado e histórico
   ------------------------------------------------------------------------- */

export interface ExamConfig {
  mode: Mode;
  topics: TopicId[];
  timed: boolean;
  /** Treino adaptativo prioriza os assuntos com mais erros. */
  adaptive?: boolean;
}

export interface AnswerRecord {
  questionId: string;
  signature: string;
  modelId: string;
  topic: TopicId;
  difficulty: Difficulty;
  /** Carta escolhida ou null se em branco. */
  answer: string | null;
  correctLetter: string;
  correct: boolean;
  seconds: number;
}

export interface TopicStat {
  correct: number;
  total: number;
}

export interface ExamRecord {
  id: string;
  finishedAt: string;
  config: ExamConfig;
  score: number;
  percentage: number;
  correct: number;
  wrong: number;
  blank: number;
  seconds: number;
  points: number;
  byTopic: Record<string, TopicStat>;
  byDifficulty: Record<string, TopicStat>;
  answers: AnswerRecord[];
  unlocked: string[];
}

export interface Settings {
  theme: 'light' | 'dark';
  mode: Mode;
  topics: TopicId[];
  timed: boolean;
}

export interface Progress {
  exams: ExamRecord[];
  points: number;
  bestScore: number;
  bestStreak: number;
  questionsAnswered: number;
  questionsCorrect: number;
  /** Assinaturas já usadas (evita repetir questões). */
  used: string[];
  /** Erros por assinatura, para o treino adaptativo. */
  mistakes: Record<string, { topic: TopicId; modelId: string; wrong: number; total: number }>;
  unlocked: string[];
  /** Sequência atual de acertos consecutivos. */
  streak: number;
  lastExamDay: string | null;
  /** Metas de estudo. */
  goal: { perWeek: number; done: number; weekKey: string };
}
