import {
  Box,
  Amphora,
  CalendarCheck,
  ChartNoAxesColumn,
  Flag,
  Flame,
  Gauge,
  GlassWater,
  Lock,
  Medal,
  Mountain,
  PartyPopper,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button, Metric, Panel, Progress, SectionTitle } from '../components/ui';
import { ACHIEVEMENTS } from '../engine/progress';
import { summarize } from '../store/storage';
import { clock, cn, fmt } from '../lib/utils';
import type { Progress as ProgressType } from '../types';

const ICONS: Record<string, LucideIcon> = {
  Flag,
  Sparkles,
  Box,
  GlassWater,
  PartyPopper,
  Amphora,
  ChartNoAxesColumn,
  Target,
  Flame,
  Zap,
  Trophy,
  CalendarCheck,
  Gauge,
  Mountain,
  TrendingUp,
};

const TONES = {
  primary: { chip: 'bg-primary-soft text-primary', bar: 'primary' as const },
  ok: { chip: 'bg-ok-soft text-ok', bar: 'ok' as const },
  gold: { chip: 'bg-gold-soft text-gold', bar: 'gold' as const },
  info: { chip: 'bg-info-soft text-info', bar: 'info' as const },
};

export function Achievements({
  progress,
  onNavigate,
}: {
  progress: ProgressType;
  onNavigate: (route: 'inicio' | 'historico') => void;
}) {
  const summary = summarize(progress);
  const unlocked = ACHIEVEMENTS.filter((a) => progress.unlocked.includes(a.id));
  const locked = ACHIEVEMENTS.filter((a) => !progress.unlocked.includes(a.id));

  return (
    <div className="space-y-9">
      <section>
        <h1 className="text-hero font-display font-bold">
          {progress.points}
          <span className="ml-2 text-h2 font-semibold text-muted">pontos</span>
        </h1>
        <p className="mt-2 max-w-[62ch] text-body text-ink-soft">
          Cada acerto vale 10 pontos no fácil, 15 no intermediário e 20 no difícil. Sequências de 5 acertos rendem bônus,
          e simulado perfeito soma 100. As medalhas abaixo são desbloqueadas de verdade, com base no seu histórico.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Maior nota" value={fmt(progress.bestScore, 1).replace('.', ',')} tone="ok" hint="recorde pessoal" />
          <Metric label="Sequência atual" value={String(progress.streak)} tone="primary" hint="acertos seguidos" />
          <Metric label="Melhor sequência" value={String(progress.bestStreak)} tone="gold" />
          <Metric label="Questões respondidas" value={String(summary.answered)} hint={`${fmt(summary.accuracy, 1)}% de acerto`} />
        </div>
      </section>

      <section>
        <SectionTitle hint={`${unlocked.length} de ${ACHIEVEMENTS.length} conquistadas`}>Medalhas</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {unlocked.map((a) => {
            const Icon = ICONS[a.icon] ?? Medal;
            const tone = TONES[a.tone];
            return (
              <Panel key={a.id} className="anim-pop flex gap-3 border-gold/40 p-4">
                <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', tone.chip)}>
                  <Icon size={22} aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-ink">{a.name}</h3>
                  <p className="text-sm text-ink-soft">{a.description}</p>
                  <p className="mt-1 text-sm font-semibold text-gold tnum">+{a.bonus} pts</p>
                </div>
              </Panel>
            );
          })}

          {locked.map((a) => {
            const Icon = ICONS[a.icon] ?? Medal;
            const meter = a.meter?.(progress) ?? 0;
            return (
              <Panel key={a.id} className="flex gap-3 p-4 opacity-90">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-surface-2 text-muted">
                  <Icon size={22} aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 font-display font-bold text-ink-soft">
                    {a.name}
                    <Lock size={13} className="text-muted" aria-hidden />
                  </h3>
                  <p className="text-sm text-muted">{a.description}</p>
                  {a.meter ? (
                    <>
                      <Progress value={meter} tone={TONES[a.tone].bar} className="mt-2 h-1.5" />
                      <p className="mt-1 text-sm text-muted tnum">{Math.round(meter * 100)}% do caminho</p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-muted">Sem progresso ainda</p>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
        {unlocked.length === 0 ? (
          <Panel className="mt-4 p-5">
            <p className="text-body text-ink-soft">
              Nenhuma medalha ainda. A primeira aparece assim que você concluir um simulado de 10 questões.
            </p>
            <Button className="mt-3" onClick={() => onNavigate('inicio')} icon={<Play size={17} aria-hidden />}>
              Iniciar novo simulado
            </Button>
          </Panel>
        ) : null}
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel className="p-5">
          <h3 className="font-display font-bold text-ink">Metas e constância</h3>
          <div className="mt-3 space-y-3">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-soft">Meta da semana</span>
                <span className="tnum text-muted">
                  {progress.goal.done}/{progress.goal.perWeek} simulados
                </span>
              </div>
              <Progress value={progress.goal.perWeek ? progress.goal.done / progress.goal.perWeek : 0} tone="gold" className="mt-1" />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-soft">Rumo às 100 questões</span>
                <span className="tnum text-muted">{Math.min(100, progress.questionsAnswered)}/100</span>
              </div>
              <Progress value={Math.min(1, progress.questionsAnswered / 100)} tone="primary" className="mt-1" />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-soft">Cinco simulados</span>
                <span className="tnum text-muted">{Math.min(5, progress.exams.length)}/5</span>
              </div>
              <Progress value={Math.min(1, progress.exams.length / 5)} tone="info" className="mt-1" />
            </div>
          </div>
          <p className="mt-3 text-sm text-muted">
            Último simulado em {progress.lastExamDay ? new Date(`${progress.lastExamDay}T12:00:00`).toLocaleDateString('pt-BR') : 'nunca'} ·
            tempo médio {clock(summary.avgSeconds)} por prova.
          </p>
        </Panel>

        <Panel className="p-5">
          <h3 className="font-display font-bold text-ink">Pontos por nível</h3>
          <ul className="mt-3 space-y-2 text-body text-ink-soft">
            <li className="flex justify-between border-b border-line pb-2">
              <span>Fácil</span>
              <span className="font-semibold tnum text-ink">10 pts por acerto</span>
            </li>
            <li className="flex justify-between border-b border-line pb-2">
              <span>Intermediário</span>
              <span className="font-semibold tnum text-ink">15 pts por acerto</span>
            </li>
            <li className="flex justify-between border-b border-line pb-2">
              <span>Difícil</span>
              <span className="font-semibold tnum text-ink">20 pts por acerto</span>
            </li>
            <li className="flex justify-between border-b border-line pb-2">
              <span>5 acertos seguidos</span>
              <span className="font-semibold tnum text-gold">+25 pts</span>
            </li>
            <li className="flex justify-between">
              <span>Simulado perfeito</span>
              <span className="font-semibold tnum text-ok">+100 pts</span>
            </li>
          </ul>
          <Button variant="outline" block className="mt-4" onClick={() => onNavigate('historico')}>
            Ver histórico de desempenho
          </Button>
        </Panel>
      </section>
    </div>
  );
}
