import { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarRange, Eraser, Play, Target, TrendingUp } from 'lucide-react';
import { Button, Metric, Modal, Panel, Progress, SectionTitle, Segmented } from '../components/ui';
import { TOPIC_BY_ID, type ExamRecord, type Mode, type Progress as ProgressType, type TopicId } from '../types';
import { summarize } from '../store/storage';
import { classificationOf } from '../engine/progress';
import { clock, cn, fmt } from '../lib/utils';

export function HistoryPage({
  progress,
  setProgress,
  onClear,
  onNavigate,
  onTrain,
}: {
  progress: ProgressType;
  setProgress: (updater: (p: ProgressType) => ProgressType) => void;
  onClear: () => void;
  onNavigate: (route: 'inicio') => void;
  onTrain: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const [openExam, setOpenExam] = useState<string | null>(null);
  const summary = useMemo(() => summarize(progress), [progress]);

  const series = summary.series.map((s, i) => ({ ...s, media: movingAverage(summary.series.map((x) => x.score), i) }));
  const topicBars = summary.byTopic.filter((t) => t.total > 0).map((t) => ({
    label: t.label,
    value: Math.round(t.rate * 100),
    total: t.total,
  }));

  if (progress.exams.length === 0) {
    return (
      <div className="mx-auto mt-8 max-w-2xl">
        <SectionTitle hint="Tudo é calculado a partir das suas provas.">Histórico de desempenho</SectionTitle>
        <Panel className="mt-5 p-8 text-center">
          <h3 className="font-display text-h2 font-bold">Nenhum simulado registrado</h3>
          <p className="mx-auto mt-2 max-w-[52ch] text-body text-ink-soft">
            Faça o primeiro simulado para começar a acumular notas, tempo médio, aproveitamento por assunto e
            conquistas. Nada sai deste navegador.
          </p>
          <Button className="mt-5" onClick={() => onNavigate('inicio')} icon={<Play size={17} aria-hidden />}>
            Iniciar novo simulado
          </Button>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle hint={`${progress.exams.length} simulado(s) salvos neste navegador.`}>Histórico de desempenho</SectionTitle>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Simulados realizados" value={String(summary.exams)} tone="primary" />
          <Metric label="Média geral das notas" value={fmt(summary.avgScore, 1).replace('.', ',')} hint="de 0 a 10" />
          <Metric label="Maior nota" value={fmt(summary.best, 1).replace('.', ',')} tone="ok" />
          <Metric label="Questões respondidas" value={String(summary.answered)} />
          <Metric label="Acerto acumulado" value={`${fmt(summary.accuracy, 1)}%`.replace('.', ',')} tone={summary.accuracy >= 70 ? 'ok' : 'primary'} />
          <Metric label="Tempo médio por prova" value={clock(summary.avgSeconds)} hint={`${Math.round(summary.avgSeconds / 10)}s por questão`} tone="info" />
          <Metric label="Pontos" value={String(summary.points)} tone="gold" />
          <Metric label="Sequência atual" value={`${summary.streak}`} hint={`recorde ${summary.bestStreak}`} />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel className="p-5">
          <h3 className="flex items-center gap-2 font-display font-bold text-ink">
            <TrendingUp size={17} className="text-primary" aria-hidden />
            Evolução das notas
          </h3>
          <div className="mt-3 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -16, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="evolucao" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--c-primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--c-primary)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--c-line)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                <Tooltip
                  contentStyle={{ background: 'var(--c-surface)', border: '1px solid var(--c-line)', borderRadius: 14, color: 'var(--c-ink)', fontSize: 13 }}
                  formatter={(value: unknown, name: unknown) => [
                    Number(value).toFixed(1).replace('.', ','),
                    name === 'score' ? 'nota' : 'média móvel',
                  ]}
                />
                <Area type="monotone" dataKey="media" stroke="var(--c-info)" strokeWidth={2} strokeDasharray="5 4" fill="none" />
                <Area type="monotone" dataKey="score" stroke="var(--c-primary)" strokeWidth={2.5} fill="url(#evolucao)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-muted">Linha cheia: nota de cada simulado. Linha tracejada: média móvel das últimas três provas.</p>
        </Panel>

        <div className="space-y-5">
          <Panel className="p-5">
            <h3 className="font-display font-bold text-ink">Assuntos com mais dificuldade</h3>
            {topicBars.length === 0 ? (
              <p className="mt-2 text-body text-ink-soft">Ainda não há dados suficientes.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {summary.weakest.map((w) => (
                  <li key={w.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-body font-semibold text-ink">{w.label}</span>
                      <span className="text-sm text-muted tnum">{Math.round(w.rate * 100)}% em {w.total} questões</span>
                    </div>
                    <Progress value={w.rate} tone={w.rate >= 0.7 ? 'ok' : w.rate >= 0.4 ? 'primary' : 'bad'} className="mt-1.5" />
                  </li>
                ))}
              </ul>
            )}
            <Button variant="soft" block className="mt-4" onClick={onTrain} icon={<Target size={17} aria-hidden />}>
              Treinar questões que errei
            </Button>
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 font-display font-bold text-ink">
              <CalendarRange size={17} className="text-gold" aria-hidden />
              Meta de simulados por semana
            </h3>
            <Segmented
              className="mt-3"
              label="Meta semanal"
              size="sm"
              value={String(progress.goal.perWeek)}
              onChange={(v) =>
                setProgress((p) => ({
                  ...p,
                  goal: { ...p.goal, perWeek: Number(v), done: p.goal.weekKey === currentWeek() ? p.goal.done : 0 },
                }))
              }
              options={[1, 2, 3, 4, 5, 7].map((n) => ({ value: String(n), label: `${n}/semana` }))}
            />
            <p className="mt-3 text-sm text-muted">
              {progress.goal.done} de {progress.goal.perWeek} concluídos nesta semana.
            </p>
            <Progress value={progress.goal.perWeek ? progress.goal.done / progress.goal.perWeek : 0} tone="gold" className="mt-2" />
          </Panel>
        </div>
      </section>

      <section>
        <SectionTitle hint="Clique em um simulado para ver o resumo por assunto.">Últimos simulados</SectionTitle>
        <div className="mt-4 space-y-2.5">
          {[...progress.exams].reverse().slice(0, 12).map((exam) => (
            <ExamRow key={exam.id} exam={exam} open={openExam === exam.id} onToggle={() => setOpenExam(openExam === exam.id ? null : exam.id)} />
          ))}
        </div>
        <div className="mt-6 h-[220px]">
          <Panel className="h-full p-5">
            <h3 className="font-display font-bold text-ink">Aproveitamento acumulado por assunto</h3>
            <div className="mt-2 h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicBars} margin={{ left: -20, right: 8, top: 12, bottom: 0 }}>
                  <CartesianGrid stroke="var(--c-line)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--c-muted)', fontSize: 11 }} stroke="var(--c-line-strong)" interval={0} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                  <Tooltip
                    cursor={{ fill: 'var(--c-primary-soft)', opacity: 0.35 }}
                    contentStyle={{ background: 'var(--c-surface)', border: '1px solid var(--c-line)', borderRadius: 14, color: 'var(--c-ink)', fontSize: 13 }}
                    formatter={(value: unknown) => [`${value}%`, 'acertos']}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={44}>
                    {topicBars.map((b) => (
                      <Cell key={b.label} fill={b.value >= 70 ? 'var(--c-ok)' : b.value >= 40 ? 'var(--c-primary)' : 'var(--c-bad)'} />
                    ))}
                    <LabelList dataKey="value" position="top" formatter={(v: unknown) => `${v}%`} style={{ fill: 'var(--c-ink-soft)', fontSize: 12 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </section>

      <section>
        <Panel className="flex flex-wrap items-center justify-between gap-4 border-bad/30 bg-bad-soft/40 p-5">
          <div>
            <h3 className="font-display font-bold text-ink">Limpar histórico</h3>
            <p className="text-body text-ink-soft">
              Apaga simulados, pontos, conquistas e o registro de questões já usadas. A ação não pode ser desfeita.
            </p>
          </div>
          <Button variant="danger" onClick={() => setConfirm(true)} icon={<Eraser size={17} aria-hidden />}>
            Limpar tudo
          </Button>
        </Panel>
      </section>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Apagar todo o histórico?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirm(false);
                onClear();
              }}
            >
              Sim, apagar
            </Button>
          </>
        }
      >
        Seus {progress.exams.length} simulados, {progress.points} pontos e {progress.unlocked.length} conquistas serão
        removidos deste navegador.
      </Modal>
    </div>
  );
}

function currentWeek() {
  const d = new Date();
  return `${d.getFullYear()}-W${String(Math.ceil(((d.getTime() - new Date(Date.UTC(d.getUTCFullYear(), 0, 1)).getTime()) / 86400000 + 1) / 7)).padStart(2, '0')}`;
}

function movingAverage(values: number[], index: number) {
  const from = Math.max(0, index - 2);
  const slice = values.slice(from, index + 1);
  return Math.round((slice.reduce((s, v) => s + v, 0) / slice.length) * 100) / 100;
}

function ExamRow({ exam, open, onToggle }: { exam: ExamRecord; open: boolean; onToggle: () => void }) {
  const cls = classificationOf(exam.percentage);
  const date = new Date(exam.finishedAt);
  return (
    <Panel className="overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-start transition-colors duration-180 hover:bg-surface-2"
      >
        <span className="font-display text-h2 font-bold tnum text-ink">{fmt(exam.score, 1).replace('.', ',')}</span>
        <span className="min-w-[120px] flex-1">
          <span className="block font-display font-semibold text-ink">
            {date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} · {labelOf(exam.config.mode)}
          </span>
          <span className="block text-sm text-muted">
            {exam.correct} acertos, {exam.wrong} erros, {exam.blank} em branco · {clock(exam.seconds)}
          </span>
        </span>
        <span className={cn('font-display text-sm font-bold', cls.tone === 'ok' ? 'text-ok' : cls.tone === 'bad' ? 'text-bad' : 'text-primary')}>
          {cls.label}
        </span>
        <span className="text-sm text-muted tnum">+{exam.points} pts</span>
      </button>
      {open ? (
        <div className="grid gap-3 border-t border-line bg-surface-2 p-4 sm:grid-cols-2">
          {Object.entries(exam.byTopic).map(([topic, stat]) => (
            <div key={topic}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-ink-soft">{TOPIC_BY_ID.get(topic as TopicId)?.short ?? topic}</span>
                <span className="tnum text-muted">
                  {stat.correct}/{stat.total}
                </span>
              </div>
              <Progress value={stat.total ? stat.correct / stat.total : 0} tone={stat.correct / Math.max(1, stat.total) >= 0.7 ? 'ok' : 'primary'} className="mt-1" />
            </div>
          ))}
          <p className="text-sm text-muted sm:col-span-2">
            Assuntos deste simulado: {exam.config.topics.map((t) => TOPIC_BY_ID.get(t)?.short ?? t).join(', ')} ·{' '}
            {exam.config.timed ? 'com cronômetro' : 'sem cronômetro'}
            {exam.config.adaptive ? ' · treino adaptativo' : ''}
          </p>
        </div>
      ) : null}
    </Panel>
  );
}

function labelOf(mode: Mode) {
  return mode === 'misto' ? 'Misto' : mode === 'facil' ? 'Fácil' : mode === 'intermediario' ? 'Intermediário' : 'Difícil';
}
