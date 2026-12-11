import type { Difficulty, ExamRecord, Progress, TopicId } from '../types';
import { TOPICS } from '../types';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  /** Nome do ícone Lucide usado na interface. */
  icon: string;
  tone: 'primary' | 'ok' | 'gold' | 'info';
  /** Pontos concedidos uma única vez. */
  bonus: number;
  check: (p: Progress) => boolean;
  /** Progresso textual (0-1) para a barra de evolução. */
  meter?: (p: Progress) => number;
}

function topicStats(p: Progress, topics: TopicId[]) {
  let correct = 0;
  let total = 0;
  for (const exam of p.exams) {
    for (const topic of topics) {
      const stat = exam.byTopic[topic];
      if (stat) {
        correct += stat.correct;
        total += stat.total;
      }
    }
  }
  return { correct, total, rate: total ? correct / total : 0 };
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-exam',
    name: 'Primeiro simulado concluído',
    description: 'Você terminou o seu primeiro simulado completo de 10 questões.',
    icon: 'Flag',
    tone: 'primary',
    bonus: 50,
    check: (p) => p.exams.length >= 1,
    meter: (p) => Math.min(1, p.exams.length),
  },
  {
    id: 'perfect-score',
    name: 'Nota máxima',
    description: 'Acertou as 10 questões de um mesmo simulado.',
    icon: 'Sparkles',
    tone: 'gold',
    bonus: 200,
    check: (p) => p.exams.some((e) => e.correct === e.answers.length && e.correct > 0),
    meter: (p) => (p.exams.some((e) => e.correct === 10) ? 1 : Math.max(0, ...p.exams.map((e) => e.correct / 10))),
  },
  {
    id: 'master-prisms',
    name: 'Mestre dos Prismas',
    description: 'Pelo menos 80% de acerto em 10 questões de prismas e cilindros.',
    icon: 'Box',
    tone: 'primary',
    bonus: 150,
    check: (p) => {
      const s = topicStats(p, ['prismas-cilindros']);
      return s.total >= 10 && s.rate >= 0.8;
    },
    meter: (p) => {
      const s = topicStats(p, ['prismas-cilindros']);
      return Math.min(1, s.correct / 8);
    },
  },
  {
    id: 'specialist-cylinders',
    name: 'Especialista em Cilindros',
    description: '10 acertos seguidos somando cilindros e seus problemas de capacidade.',
    icon: 'GlassWater',
    tone: 'info',
    bonus: 150,
    check: (p) => p.exams.filter((e) => (e.byTopic['prismas-cilindros']?.correct ?? 0) >= 2).length >= 3,
    meter: (p) =>
      Math.min(1, p.exams.filter((e) => (e.byTopic['prismas-cilindros']?.correct ?? 0) >= 2).length / 3),
  },
  {
    id: 'pyramids-cones',
    name: 'Domínio de Pirâmides e Cones',
    description: 'Pelo menos 80% de acerto em 10 questões de pirâmides e cones.',
    icon: 'PartyPopper',
    tone: 'primary',
    bonus: 150,
    check: (p) => {
      const s = topicStats(p, ['piramides-cones']);
      return s.total >= 10 && s.rate >= 0.8;
    },
    meter: (p) => Math.min(1, topicStats(p, ['piramides-cones']).correct / 8),
  },
  {
    id: 'frustum-master',
    name: 'REI dos Troncos',
    description: '80% de acerto em 10 questões de troncos de pirâmide e de cone.',
    icon: 'Amphora',
    tone: 'info',
    bonus: 150,
    check: (p) => {
      const s = topicStats(p, ['troncos']);
      return s.total >= 10 && s.rate >= 0.8;
    },
    meter: (p) => Math.min(1, topicStats(p, ['troncos']).correct / 8),
  },
  {
    id: 'statistics-master',
    name: 'Mestre da Estatística',
    description: 'Pelo menos 80% de acerto em 10 questões de gráficos, tabelas e médias.',
    icon: 'ChartNoAxesColumn',
    tone: 'ok',
    bonus: 150,
    check: (p) => {
      const s = topicStats(p, ['graficos-tabelas', 'tendencia-central']);
      return s.total >= 10 && s.rate >= 0.8;
    },
    meter: (p) => Math.min(1, topicStats(p, ['graficos-tabelas', 'tendencia-central']).correct / 8),
  },
  {
    id: 'hundred-questions',
    name: '100 questões respondidas',
    description: 'Você já respondeu 100 questões no aplicativo.',
    icon: 'Target',
    tone: 'gold',
    bonus: 120,
    check: (p) => p.questionsAnswered >= 100,
    meter: (p) => Math.min(1, p.questionsAnswered / 100),
  },
  {
    id: 'streak-five',
    name: 'Cinco acertos seguidos',
    description: 'Emendou 5 respostas corretas sem errar nenhuma.',
    icon: 'Flame',
    tone: 'ok',
    bonus: 80,
    check: (p) => p.bestStreak >= 5,
    meter: (p) => Math.min(1, p.bestStreak / 5),
  },
  {
    id: 'streak-ten',
    name: 'Dez sem falhar',
    description: 'Sequência de 10 acertos consecutivos entre um simulado e outro.',
    icon: 'Zap',
    tone: 'ok',
    bonus: 160,
    check: (p) => p.bestStreak >= 10,
    meter: (p) => Math.min(1, p.bestStreak / 10),
  },
  {
    id: 'five-exams',
    name: 'Cinco simulados consecutivos',
    description: 'Constância: cinco simulados concluídos.',
    icon: 'Trophy',
    tone: 'primary',
    bonus: 130,
    check: (p) => p.exams.length >= 5,
    meter: (p) => Math.min(1, p.exams.length / 5),
  },
  {
    id: 'goal-week',
    name: 'Meta da semana cumprida',
    description: 'Alcançou a meta semanal de simulados definida em Histórico.',
    icon: 'CalendarCheck',
    tone: 'gold',
    bonus: 100,
    check: (p) => p.goal.perWeek > 0 && p.goal.done >= p.goal.perWeek,
    meter: (p) => (p.goal.perWeek ? Math.min(1, p.goal.done / p.goal.perWeek) : 0),
  },
  {
    id: 'fast-accurate',
    name: 'Rápido e preciso',
    description: 'Simulado com nota 8 ou mais em menos de 90 segundos por questão.',
    icon: 'Gauge',
    tone: 'info',
    bonus: 140,
    check: (p) => p.exams.some((e) => e.score >= 8 && e.seconds / Math.max(1, e.answers.length) < 90),
    meter: (p) => (p.exams.some((e) => e.score >= 8 && e.seconds / 10 < 90) ? 1 : 0),
  },
  {
    id: 'hard-mode',
    description: 'Nota 7 ou mais em um simulado todo no nível difícil.',
    name: 'Sem medo do difícil',
    icon: 'Mountain',
    tone: 'gold',
    bonus: 170,
    check: (p) => p.exams.some((e) => e.config.mode === 'dificil' && e.score >= 7),
    meter: (p) => Math.min(1, Math.max(0, ...p.exams.filter((e) => e.config.mode === 'dificil').map((e) => e.score / 7), 0)),
  },
  {
    id: 'comeback',
    name: 'Recuperação de conteúdo',
    description: 'Melhorou 2 pontos ou mais em um assunto depois de treinar os erros.',
    icon: 'TrendingUp',
    tone: 'ok',
    bonus: 160,
    check: (p) => {
      if (p.exams.length < 3) return false;
      const first = p.exams[0]!;
      const last = p.exams[p.exams.length - 1]!;
      return TOPICS.some((t) => {
        const a = first.byTopic[t.id];
        const b = last.byTopic[t.id];
        if (!a || !b || a.total < 2 || b.total < 2) return false;
        return b.correct / b.total - a.correct / a.total >= 0.34;
      });
    },
  },
];

/** Pontuação de um simulado: base + bônus por dificuldade e sequência. */
export function scoreExam(answers: ExamRecord['answers'], streakStart: number) {
  const base: Record<Difficulty, number> = { facil: 10, intermediario: 15, dificil: 20 };
  let points = 0;
  let streak = streakStart;
  let best = streakStart;
  for (const a of answers) {
    if (a.correct) {
      points += base[a.difficulty];
      streak += 1;
      best = Math.max(best, streak);
      if (streak > 0 && streak % 5 === 0) points += 25;
    } else {
      streak = 0;
      if (a.answer) points -= 0;
    }
  }
  const perfect = answers.every((a) => a.correct) && answers.length > 0;
  if (perfect) points += 100;
  return { points: Math.max(0, points), best, streak };
}

export function classificationOf(percentage: number): { label: string; tone: 'ok' | 'primary' | 'info' | 'bad' } {
  if (percentage >= 90) return { label: 'Excelente', tone: 'ok' };
  if (percentage >= 70) return { label: 'Muito bom', tone: 'ok' };
  if (percentage >= 60) return { label: 'Bom', tone: 'info' };
  if (percentage >= 40) return { label: 'Precisa melhorar', tone: 'primary' };
  return { label: 'Necessita de revisão', tone: 'bad' };
}
