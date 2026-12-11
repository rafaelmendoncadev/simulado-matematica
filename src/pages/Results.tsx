import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Lightbulb,
  Redo,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { Button, Metric, Panel, Progress, SectionTitle, Segmented } from '../components/ui';
import { FigureView } from '../components/FigureView';
import { MathTex, MathText } from '../components/Math';
import { classificationOf } from '../engine/progress';
import { summarize } from '../store/storage';
import { clock, cn, fmt } from '../lib/utils';
import { DIFFICULTY_LABEL, TOPIC_BY_ID, TOPICS } from '../types';
import type { ExamConfig, ExamRecord, Progress as ProgressType, Question } from '../types';

type Filter = 'todas' | 'erradas' | 'branco' | 'acertos';

export function Results({
  record,
  questions,
  progress,
  onRestart,
  onTrain,
  onNavigate,
}: {
  record: ExamRecord;
  questions: Question[];
  progress: ProgressType;
  onRestart: (config: ExamConfig) => void;
  onTrain: () => void;
  onNavigate: (route: 'revisao' | 'historico' | 'inicio') => void;
}) {
  const [filter, setFilter] = useState<Filter>('todas');
  const summary = summarize(progress);
  const classification = classificationOf(record.percentage);
  const secondsPerQuestion = Math.round(record.seconds / Math.max(1, record.answers.length));
  const avgTime = summary.avgSeconds ? Math.round(summary.avgSeconds / 10) : 0;

  const topicData = TOPICS.filter((t) => record.byTopic[t.id]).map((t) => ({
    label: t.short,
    value: Math.round(((record.byTopic[t.id]!.correct / record.byTopic[t.id]!.total) * 100)),
    correct: record.byTopic[t.id]!.correct,
    total: record.byTopic[t.id]!.total,
  }));

  const diffData = (['facil', 'intermediario', 'dificil'] as const)
    .filter((d) => record.byDifficulty[d])
    .map((d) => ({
      label: DIFFICULTY_LABEL[d],
      value: Math.round((record.byDifficulty[d]!.correct / record.byDifficulty[d]!.total) * 100),
    }));

  const evolution = summary.series.slice(-12);

  const visible = useMemo(() => {
    return questions.filter((q) => {
      const answer = record.answers.find((a) => a.questionId === q.id);
      if (filter === 'erradas') return answer && !answer.correct && answer.answer;
      if (filter === 'branco') return answer && !answer.answer;
      if (filter === 'acertos') return answer?.correct;
      return true;
    });
  }, [filter, questions, record.answers]);

  return (
    <div className="space-y-10">
      {/* ------------------------------------------------------------ resumo */}
      <section>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Panel className="relative overflow-hidden p-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-soft opacity-70"
            />
            <p className="relative text-sm text-muted">Sua nota neste simulado</p>
            <p className="relative mt-1 font-display leading-none text-ink">
              <span className="text-[clamp(3.4rem,12vw,5.6rem)] font-bold tnum">{fmt(record.score, 1).replace('.', ',')}</span>
              <span className="ml-1 text-h2 font-semibold text-muted">/10</span>
            </p>
            <p
              className={cn(
                'relative mt-2 inline-flex items-center gap-2 font-display text-h2 font-bold',
                classification.tone === 'ok' ? 'text-ok' : classification.tone === 'bad' ? 'text-bad' : 'text-primary',
              )}
            >
              <Sparkles size={20} aria-hidden />
              {classification.label}
            </p>
            <Progress value={record.percentage / 100} tone={record.percentage >= 70 ? 'ok' : record.percentage >= 40 ? 'primary' : 'bad'} className="relative mt-4" />
            <p className="relative mt-2 text-body text-ink-soft">
              Aproveitamento de {fmt(record.percentage, 1)}% ({record.correct} de {record.answers.length})
            </p>
            <p className="relative mt-1 text-sm text-muted">
              Configuração: {DIFFICULTY_LABEL[record.config.mode as never] ?? 'Misto'} ·{' '}
              {record.config.topics.map((t) => TOPIC_BY_ID.get(t)?.short ?? t).join(', ')}
            </p>
          </Panel>

          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="Acertos" value={String(record.correct)} tone="ok" hint="respostas corretas" />
            <Metric label="Erros" value={String(record.wrong)} tone="bad" hint="respostas incorretas" />
            <Metric label="Em branco" value={String(record.blank)} tone="ink" hint="não respondidas" />
            <Metric
              label="Tempo utilizado"
              value={clock(record.seconds)}
              tone="info"
              hint={`${secondsPerQuestion}s por questão · média histórica ${avgTime}s`}
            />
            <Metric label="Pontos ganhos" value={`+${record.points}`} tone="gold" hint={`total ${progress.points} pts`} />
            <Metric
              label="Sequência"
              value={`${progress.streak}`}
              tone="primary"
              hint={`melhor sequência: ${progress.bestStreak}`}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button onClick={() => onRestart(record.config)} icon={<Redo size={17} aria-hidden />}>
            Novo simulado (10 questões inéditas)
          </Button>
          <Button variant="soft" onClick={onTrain} icon={<TrendingUp size={17} aria-hidden />}>
            Treinar questões que errei
          </Button>
          <Button variant="outline" onClick={() => onNavigate('revisao')} icon={<BookOpen size={17} aria-hidden />}>
            Revisar conteúdo
          </Button>
          <Button variant="ghost" onClick={() => onNavigate('historico')} icon={<Target size={17} aria-hidden />}>
            Ver histórico
          </Button>
        </div>
      </section>

      {/* --------------------------------------------------- desempenho detalhado */}
      <section>
        <SectionTitle hint="Cada barra considera apenas as questões deste simulado.">
          Desempenho por assunto e por dificuldade
        </SectionTitle>
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <Panel className="p-5">
            <h3 className="font-display font-bold text-ink">Aproveitamento por assunto</h3>
            <div className="mt-3 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 4 }}>
                  <CartesianGrid horizontal={false} stroke="var(--c-line)" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={130}
                    tick={{ fill: 'var(--c-ink-soft)', fontSize: 12 }}
                    stroke="var(--c-line-strong)"
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--c-primary-soft)', opacity: 0.4 }}
                    contentStyle={{
                      background: 'var(--c-surface)',
                      border: '1px solid var(--c-line)',
                      borderRadius: 14,
                      color: 'var(--c-ink)',
                      fontSize: 13,
                    }}
                    formatter={(value: unknown) => [`${value}%`, 'acertos']}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={22}>
                    {topicData.map((entry) => (
                      <Cell key={entry.label} fill={entry.value >= 70 ? 'var(--c-ok)' : entry.value >= 40 ? 'var(--c-primary)' : 'var(--c-bad)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {topicData.map((t) => (
                <li key={t.label} className="flex justify-between gap-4">
                  <span>{t.label}</span>
                  <span className="tnum">
                    {t.correct}/{t.total}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <div className="space-y-5">
            <Panel className="p-5">
              <h3 className="font-display font-bold text-ink">Por nível de dificuldade</h3>
              <div className="mt-3 space-y-3">
                {diffData.map((d) => (
                  <div key={d.label}>
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-soft">{d.label}</span>
                      <span className="font-semibold tnum text-ink">{d.value}%</span>
                    </div>
                    <Progress value={d.value / 100} tone={d.value >= 70 ? 'ok' : d.value >= 40 ? 'primary' : 'bad'} className="mt-1" />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted">
                {record.blank > 0
                  ? `Entregou ${record.blank} questão(ões) em branco: elas contam como erro no aproveitamento.`
                  : 'Você respondeu todas as questões. Isso garante que nenhuma lacuna passe despercebida.'}
              </p>
            </Panel>

            <Panel className="p-5">
              <h3 className="font-display font-bold text-ink">Evolução das notas</h3>
              {evolution.length >= 2 ? (
                <div className="mt-3 h-[168px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={evolution} margin={{ left: -18, right: 8, top: 6, bottom: 0 }}>
                      <defs>
                        <linearGradient id="nota" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--c-primary)" stopOpacity={0.45} />
                          <stop offset="100%" stopColor="var(--c-primary)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="var(--c-line)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                      <YAxis domain={[0, 10]} tick={{ fill: 'var(--c-muted)', fontSize: 12 }} stroke="var(--c-line-strong)" />
                      <Tooltip
                        contentStyle={{
                          background: 'var(--c-surface)',
                          border: '1px solid var(--c-line)',
                          borderRadius: 14,
                          color: 'var(--c-ink)',
                          fontSize: 13,
                        }}
                        formatter={(value: unknown) => [Number(value).toFixed(1).replace('.', ','), 'nota']}
                      />
                      <Area type="monotone" dataKey="score" stroke="var(--c-primary)" strokeWidth={2.5} fill="url(#nota)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-2 text-body text-ink-soft">
                  Faça mais um simulado para ver a linha da sua evolução. Sua média atual é {fmt(summary.avgScore, 1).replace('.', ',')}.
                </p>
              )}
            </Panel>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- gabarito */}
      <section>
        <SectionTitle
          hint="Enunciado, sua resposta, a correta, a fórmula e a resolução completa passo a passo."
        >
          Gabarito comentado
        </SectionTitle>

        <Segmented
          className="mt-4 w-fit"
          label="Filtrar questões do gabarito"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'todas', label: 'Todas' },
            { value: 'erradas', label: `Errei (${record.wrong})` },
            { value: 'branco', label: `Em branco (${record.blank})` },
            { value: 'acertos', label: `Acertei (${record.correct})` },
          ]}
        />

        <div className="mt-4 space-y-3">
          {visible.length === 0 ? (
            <Panel className="p-6 text-center text-body text-muted">Nenhuma questão neste filtro.</Panel>
          ) : null}

          {visible.map((q) => {
            const answer = record.answers.find((a) => a.questionId === q.id);
            const correctOption = q.options.find((o) => o.correct)!;
            const chosen = q.options.find((o) => o.letter === answer?.answer);
            const topic = TOPIC_BY_ID.get(q.topic)!;
            return (
              <Panel key={q.id} className="overflow-hidden">
                <details open={!!answer && !answer.correct} className="group">
                  <summary
                    className={cn(
                      'flex cursor-pointer list-none items-center gap-3 border-l-4 p-4 transition-colors duration-180',
                      answer?.correct
                        ? 'border-l-ok bg-ok-soft/50'
                        : answer?.answer
                          ? 'border-l-bad bg-bad-soft/50'
                          : 'border-l-line-strong bg-surface-2',
                    )}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface font-display font-bold tnum text-ink shadow-soft">
                      {questions.indexOf(q) + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">
                        {topic.label} · {DIFFICULTY_LABEL[q.difficulty]}
                      </span>
                      <span className="block truncate font-display font-semibold text-ink">
                        {answer?.correct ? 'Correta' : answer?.answer ? 'Incorreta' : 'Em branco'} · gabarito{' '}
                        {correctOption.letter}) {correctOption.label}
                      </span>
                    </span>
                    <span className="shrink-0" aria-hidden>
                      {answer?.correct ? (
                        <Check size={20} className="text-ok" />
                      ) : answer?.answer ? (
                        <X size={20} className="text-bad" />
                      ) : (
                        <Clock size={20} className="text-muted" />
                      )}
                    </span>
                    <ChevronDown size={18} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden />
                  </summary>

                  <div className="space-y-5 border-t border-line p-4 sm:p-5">
                    <div>
                      <MathText className="block text-body text-ink">{q.statement}</MathText>
                      {q.figure ? (
                        <div className="mt-3 rounded-2xl border border-line bg-surface-2 p-3">
                          <FigureView figure={q.figure} />
                        </div>
                      ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className={cn('rounded-2xl border p-3.5', answer?.correct ? 'border-ok bg-ok-soft' : 'border-bad bg-bad-soft')}>
                        <p className="text-sm text-muted">Sua resposta</p>
                        {chosen ? (
                          <p className="font-display font-bold text-ink">
                            {chosen.letter}) <MathText>{chosen.label}</MathText>
                          </p>
                        ) : (
                          <p className="font-display font-bold text-muted">Não respondida</p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-ok bg-ok-soft p-3.5">
                        <p className="text-sm text-muted">Resposta correta</p>
                        <p className="font-display font-bold text-ink">
                          {correctOption.letter}) <MathText>{correctOption.label}</MathText>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-line bg-surface-2 p-4">
                      <p className="text-sm text-muted">Fórmula utilizada · {q.solution.formulaName}</p>
                      <div className="mt-1">
                        <MathTex tex={q.solution.formulaTex} display />
                      </div>
                    </div>

                    <div>
                      <h4 className="font-display font-bold text-ink">O conceito em poucas linhas</h4>
                      <MathText className="mt-1 block text-body text-ink-soft">{q.solution.concept}</MathText>
                    </div>

                    <div>
                      <h4 className="font-display font-bold text-ink">Resolução passo a passo</h4>
                      <ol className="mt-2 space-y-2.5">
                        <li className="rounded-xl bg-surface-2 p-3">
                          <p className="text-sm text-muted">Substituindo os valores</p>
                          <MathTex tex={q.solution.substitutionTex} display />
                        </li>
                        {q.solution.steps.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary tnum">
                              {i + 1}
                            </span>
                            <MathText className="pt-0.5 text-body text-ink-soft">{step.text}</MathText>
                          </li>
                        ))}
                        <li className="rounded-xl border border-ok/40 bg-ok-soft p-3">
                          <p className="text-sm text-muted">Resultado final</p>
                          <MathTex tex={q.solution.resultTex} display />
                        </li>
                      </ol>
                    </div>

                    <div>
                      <h4 className="font-display font-bold text-ink">Por que as outras alternativas estão erradas</h4>
                      <ul className="mt-2 space-y-1.5">
                        {q.options
                          .filter((o) => !o.correct)
                          .map((o) => (
                            <li key={o.letter} className="flex gap-2.5 text-body text-ink-soft">
                              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-bad-soft font-display text-sm font-bold text-bad">
                                {o.letter}
                              </span>
                              <span>
                                <MathText>{o.label}</MathText>
                                {o.why ? <span className="block text-sm text-muted">{o.why}</span> : null}
                              </span>
                            </li>
                          ))}
                      </ul>
                      {q.solution.pitfalls.length ? (
                        <p className="mt-3 text-sm text-muted">
                          Atenção especial: {q.solution.pitfalls.join('; ')}.
                        </p>
                      ) : null}
                    </div>

                    <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-4">
                      <Lightbulb size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                      <div>
                        <h4 className="font-display font-bold text-ink">Dica para questões parecidas</h4>
                        <p className="text-body text-ink-soft">{q.solution.tip}</p>
                      </div>
                    </div>
                  </div>
                </details>
              </Panel>
            );
          })}
        </div>
      </section>

      <section>
        <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h3 className="font-display text-h2 font-bold text-ink">E agora?</h3>
            <p className="text-body text-ink-soft">
              {record.percentage >= 70
                ? 'Você está bem no conteúdo. Um simulado difícil ou cronometrado é o próximo passo.'
                : record.percentage >= 40
                  ? 'Releia os comentários das questões erradas e refaça o mesmo assunto com novos números.'
                  : 'Vale revisar a teoria antes do próximo simulado: os assuntos mais fracos aparecem no histórico.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" onClick={() => onNavigate('inicio')} icon={<ArrowLeft size={17} aria-hidden />}>
              Voltar ao início
            </Button>
            <Button onClick={() => onRestart(record.config)}>Gerar outro simulado</Button>
          </div>
        </Panel>
      </section>
    </div>
  );
}
