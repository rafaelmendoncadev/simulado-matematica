import { ACHIEVEMENTS, scoreExam } from '../engine/progress';
import { TOPICS } from '../types';
import type { Difficulty, ExamConfig, ExamRecord, Progress, Question, Settings, TopicId } from '../types';

const SETTINGS_KEY = 'simulado.mat.settings.v1';
const PROGRESS_KEY = 'simulado.mat.progress.v1';
const ACTIVE_KEY = 'simulado.mat.active.v1';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  mode: 'misto',
  topics: TOPICS.map((t) => t.id),
  timed: true,
};

export const EMPTY_PROGRESS: Progress = {
  exams: [],
  points: 0,
  bestScore: 0,
  bestStreak: 0,
  questionsAnswered: 0,
  questionsCorrect: 0,
  used: [],
  mistakes: {},
  unlocked: [],
  streak: 0,
  lastExamDay: null,
  goal: { perWeek: 3, done: 0, weekKey: '' },
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return { ...fallback, ...parsed } as T;
    return fallback;
  } catch {
    return fallback;
  }
}

export function loadSettings(): Settings {
  if (typeof localStorage === 'undefined') return DEFAULT_SETTINGS;
  const s = safeParse<Settings>(localStorage.getItem(SETTINGS_KEY), DEFAULT_SETTINGS);
  const topics = (s.topics ?? []).filter((t): t is TopicId => TOPICS.some((x) => x.id === t));
  return {
    ...s,
    topics: topics.length ? topics : DEFAULT_SETTINGS.topics,
    mode: (['facil', 'intermediario', 'dificil', 'misto'] as Difficulty[]).includes(s.mode as never)
      ? s.mode
      : 'misto',
    theme: s.theme === 'dark' ? 'dark' : 'light',
  };
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* modo privado: segue sem persistir */
  }
}

export function loadProgress(): Progress {
  if (typeof localStorage === 'undefined') return EMPTY_PROGRESS;
  const p = safeParse<Progress>(localStorage.getItem(PROGRESS_KEY), EMPTY_PROGRESS);
  return {
    ...EMPTY_PROGRESS,
    ...p,
    exams: Array.isArray(p.exams) ? p.exams : [],
    used: Array.isArray(p.used) ? p.used : [],
    unlocked: Array.isArray(p.unlocked) ? p.unlocked : [],
    mistakes: p.mistakes && typeof p.mistakes === 'object' ? p.mistakes : {},
    goal: { ...EMPTY_PROGRESS.goal, ...(p.goal ?? {}) },
  };
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* ignora quota excedida */
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(ACTIVE_KEY);
    localStorage.removeItem(LAST_KEY);
  } catch {
    /* noop */
  }
}

/* -------------------------------------------------------------------------
   Sessão em andamento (sobrevive a recarregamentos de página)
   ------------------------------------------------------------------------- */

export interface ActiveSession {
  config: ExamConfig;
  questions: Question[];
  index: number;
  answers: Record<string, string | null>;
  flagged: string[];
  startedAt: number;
  secondsPerQuestion: Record<string, number>;
  draft: string;
  seed: number;
}

export function saveActive(session: ActiveSession | null) {
  try {
    if (!session) localStorage.removeItem(ACTIVE_KEY);
    else localStorage.setItem(ACTIVE_KEY, JSON.stringify(session));
  } catch {
    /* sessões grandes podem estourar a quota: o simulado continua em memória */
  }
}

export function loadActive(): ActiveSession | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(ACTIVE_KEY);
  if (!raw) return null;
  const parsed = safeParse<ActiveSession | null>(raw, null);
  if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length !== 10) return null;
  return parsed;
}

/* -------------------------------------------------------------------------
   Último resultado (persistido para sobreviver a um F5 na tela de correção)
   ------------------------------------------------------------------------- */

const LAST_KEY = 'simulado.mat.last.v1';

export interface LastExam {
  record: ExamRecord;
  questions: Question[];
}

export function saveLast(exam: LastExam | null) {
  try {
    if (!exam) localStorage.removeItem(LAST_KEY);
    else localStorage.setItem(LAST_KEY, JSON.stringify(exam));
  } catch {
    /* sem quota: o painel continua em memória */
  }
}

export function loadLast(): LastExam | null {
  if (typeof localStorage === 'undefined') return null;
  const parsed = safeParse<LastExam | null>(localStorage.getItem(LAST_KEY), null);
  if (!parsed || !parsed.record || !Array.isArray(parsed.questions) || parsed.questions.length !== 10) return null;
  return parsed;
}

/* -------------------------------------------------------------------------
   Registro de resultado
   ------------------------------------------------------------------------- */

export function weekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export interface ExamOutcome {
  progress: Progress;
  record: ExamRecord;
  unlocked: { id: string; name: string; description: string; bonus: number }[];
}

/** Aplica o resultado de um simulado ao progresso acumulado. */
export function commitExam(
  prev: Progress,
  input: {
    config: ExamConfig;
    questions: Question[];
    answers: Record<string, string | null>;
    secondsPerQuestion: Record<string, number>;
    totalSeconds: number;
  },
): ExamOutcome {
  const byTopic: Record<string, { correct: number; total: number }> = {};
  const byDifficulty: Record<string, { correct: number; total: number }> = {};
  const mistakes = { ...prev.mistakes };
  let correct = 0;
  let wrong = 0;
  let blank = 0;

  const answers = input.questions.map((q) => {
    const chosen = input.answers[q.id] ?? null;
    const right = q.options.find((o) => o.correct)!;
    const isCorrect = chosen === right.letter;
    if (isCorrect) correct += 1;
    else if (!chosen) blank += 1;
    else wrong += 1;

    byTopic[q.topic] = byTopic[q.topic] ?? { correct: 0, total: 0 };
    byTopic[q.topic]!.total += 1;
    if (isCorrect) byTopic[q.topic]!.correct += 1;

    byDifficulty[q.difficulty] = byDifficulty[q.difficulty] ?? { correct: 0, total: 0 };
    byDifficulty[q.difficulty]!.total += 1;
    if (isCorrect) byDifficulty[q.difficulty]!.correct += 1;

    const prevM = mistakes[q.signature] ?? { topic: q.topic, modelId: q.modelId, wrong: 0, total: 0 };
    mistakes[q.signature] = { ...prevM, total: prevM.total + 1, wrong: prevM.wrong + (isCorrect ? 0 : 1) };

    return {
      questionId: q.id,
      signature: q.signature,
      modelId: q.modelId,
      topic: q.topic,
      difficulty: q.difficulty,
      answer: chosen,
      correctLetter: right.letter,
      correct: isCorrect,
      seconds: input.secondsPerQuestion[q.id] ?? 0,
    };
  });

  const { points, best, streak } = scoreExam(answers, prev.streak);
  const record: ExamRecord = {
    id: `ex-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`,
    finishedAt: new Date().toISOString(),
    config: input.config,
    score: Math.round((correct / input.questions.length) * 1000) / 100,
    percentage: Math.round((correct / input.questions.length) * 1000) / 10,
    correct,
    wrong,
    blank,
    seconds: input.totalSeconds,
    points,
    byTopic,
    byDifficulty,
    answers,
    unlocked: [],
  };

  const wk = weekKey();
  const sameWeek = prev.goal.weekKey === wk;
  const next: Progress = {
    ...prev,
    exams: [...prev.exams, record].slice(-120),
    points: prev.points + points,
    bestScore: Math.max(prev.bestScore, record.score),
    bestStreak: Math.max(prev.bestStreak, best),
    streak,
    questionsAnswered: prev.questionsAnswered + answers.filter((a) => a.answer).length,
    questionsCorrect: prev.questionsCorrect + correct,
    used: [...prev.used, ...answers.map((a) => a.signature)].slice(-4000),
    mistakes,
    lastExamDay: new Date().toISOString().slice(0, 10),
    goal: {
      perWeek: prev.goal.perWeek,
      done: (sameWeek ? prev.goal.done : 0) + 1,
      weekKey: wk,
    },
  };

  const unlocked = ACHIEVEMENTS.filter((a) => !prev.unlocked.includes(a.id) && a.check(next)).map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    bonus: a.bonus,
  }));

  record.unlocked = unlocked.map((u) => u.id);
  next.unlocked = [...prev.unlocked, ...unlocked.map((u) => u.id)];
  next.points += unlocked.reduce((s, u) => s + u.bonus, 0);

  return { progress: next, record, unlocked };
}

/* -------------------------------------------------------------------------
   Estatísticas agregadas
   ------------------------------------------------------------------------- */

export interface Summary {
  exams: number;
  avgScore: number;
  best: number;
  answered: number;
  accuracy: number;
  avgSeconds: number;
  points: number;
  streak: number;
  bestStreak: number;
  byTopic: { id: TopicId; label: string; correct: number; total: number; rate: number }[];
  byDifficulty: { id: Difficulty; correct: number; total: number; rate: number }[];
  series: { index: number; label: string; score: number; date: string }[];
  weakest: { id: TopicId; label: string; rate: number; total: number }[];
  modelErrors: { modelId: string; topic: TopicId; wrong: number; total: number }[];
}

export function summarize(progress: Progress): Summary {
  const exams = progress.exams;
  const answered = exams.reduce((s, e) => s + e.answers.length, 0);
  const correct = exams.reduce((s, e) => s + e.correct, 0);
  const seconds = exams.reduce((s, e) => s + e.seconds, 0);

  const topicAgg = new Map<TopicId, { correct: number; total: number }>();
  const diffAgg = new Map<Difficulty, { correct: number; total: number }>();
  for (const e of exams) {
    for (const [topic, stat] of Object.entries(e.byTopic)) {
      const cur = topicAgg.get(topic as TopicId) ?? { correct: 0, total: 0 };
      topicAgg.set(topic as TopicId, { correct: cur.correct + stat.correct, total: cur.total + stat.total });
    }
    for (const [diff, stat] of Object.entries(e.byDifficulty)) {
      const cur = diffAgg.get(diff as Difficulty) ?? { correct: 0, total: 0 };
      diffAgg.set(diff as Difficulty, { correct: cur.correct + stat.correct, total: cur.total + stat.total });
    }
  }

  const byTopic = TOPICS.map((t) => {
    const s = topicAgg.get(t.id) ?? { correct: 0, total: 0 };
    return { id: t.id, label: t.short, ...s, rate: s.total ? s.correct / s.total : 0 };
  });

  const modelErrors = Object.values(progress.mistakes)
    .filter((m) => m.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong);

  return {
    exams: exams.length,
    avgScore: exams.length ? Math.round((exams.reduce((s, e) => s + e.score, 0) / exams.length) * 100) / 100 : 0,
    best: progress.bestScore,
    answered,
    accuracy: answered ? Math.round((correct / answered) * 1000) / 10 : 0,
    avgSeconds: exams.length ? Math.round(seconds / exams.length) : 0,
    points: progress.points,
    streak: progress.streak,
    bestStreak: progress.bestStreak,
    byTopic,
    byDifficulty: (['facil', 'intermediario', 'dificil'] as Difficulty[]).map((d) => {
      const s = diffAgg.get(d) ?? { correct: 0, total: 0 };
      return { id: d, ...s, rate: s.total ? s.correct / s.total : 0 };
    }),
    series: exams.map((e, i) => ({
      index: i + 1,
      label: `#${i + 1}`,
      score: e.score,
      date: new Date(e.finishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    })),
    weakest: byTopic
      .filter((t) => t.total >= 2)
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 3)
      .map((t) => ({ id: t.id, label: t.label, rate: t.rate, total: t.total })),
    modelErrors,
  };
}

/** Pesos de dificuldade por assunto para o treino adaptativo. */
export function adaptiveWeights(progress: Progress): {
  topicWeights: Partial<Record<TopicId, number>>;
  difficultyWeights: Partial<Record<Difficulty, number>>;
} {
  const summary = summarize(progress);
  const topicWeights: Partial<Record<TopicId, number>> = {};
  for (const t of summary.byTopic) {
    const base = t.total === 0 ? 0.35 : 1 - t.rate;
    topicWeights[t.id] = Math.max(0.12, Math.round(base * 100) / 100 + 0.15);
  }
  const difficultyWeights: Partial<Record<Difficulty, number>> = {};
  for (const d of summary.byDifficulty) {
    difficultyWeights[d.id] = d.total === 0 ? 1 : Math.max(0.2, 1 - d.rate + 0.2);
  }
  return { topicWeights, difficultyWeights };
}
