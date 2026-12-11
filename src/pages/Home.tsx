import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CircleSlash,
  History,
  ListChecks,
  Medal,
  Play,
  Timer,
  TimerOff,
  TrendingUp,
} from 'lucide-react';
import { Button, Modal, Panel, Progress, SectionTitle, Segmented, SelectTile, Switch } from '../components/ui';
import { FigureView } from '../components/FigureView';
import { MathText } from '../components/Math';
import { REGISTRY } from '../engine/models';
import { QUESTIONS_PER_EXAM, distributeTopics } from '../engine/generator';
import { ACHIEVEMENTS } from '../engine/progress';
import { summarize, type ActiveSession } from '../store/storage';
import { TOPICS } from '../types';
import type { ExamConfig, Mode, Progress as ProgressType, Settings, TopicId } from '../types';
import { cn } from '../lib/utils';

const MODES: { value: Mode; label: string }[] = [
  { value: 'facil', label: 'Fácil' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'dificil', label: 'Difícil' },
  { value: 'misto', label: 'Misto' },
];

const MODE_HELP: Record<Mode, string> = {
  facil: 'Aplicação direta de fórmulas e reconhecimento de conceitos.',
  intermediario: 'Interpretação do enunciado com duas ou três etapas de conta.',
  dificil: 'Situações-problema contextualizadas, com várias etapas e unidades.',
  misto: '3 fáceis, 4 intermediárias e 3 difíceis na mesma prova.',
};

const GROUPS: { id: 'Geometria espacial' | 'Estatística'; blurb: string }[] = [
  { id: 'Geometria espacial', blurb: 'Sólidos com medidas, áreas e volumes.' },
  { id: 'Estatística', blurb: 'Dados em gráficos e tabelas, com médias.' },
];

export function Home({
  settings,
  setSettings,
  progress,
  session,
  onStart,
  onResume,
  onNavigate,
}: {
  settings: Settings;
  setSettings: (updater: (s: Settings) => Settings) => void;
  progress: ProgressType;
  session: ActiveSession | null;
  onStart: (config: ExamConfig, adaptive?: boolean) => void;
  onResume: () => void;
  onNavigate: (route: 'revisao' | 'historico' | 'conquistas') => void;
}) {
  const [noHistory, setNoHistory] = useState(false);
  const summary = summarize(progress);
  const selected = settings.topics;

  const toggleTopic = (id: TopicId) =>
    setSettings((s) => {
      const has = s.topics.includes(id);
      const topics = has ? s.topics.filter((t) => t !== id) : [...s.topics, id];
      return { ...s, topics: topics.length ? topics : [id] };
    });

  const start = () =>
    onStart({ mode: settings.mode, topics: settings.topics, timed: settings.timed });

  const train = () => {
    if (progress.exams.length === 0) {
      setNoHistory(true);
      return;
    }
    onStart({ mode: settings.mode, topics: TOPICS.map((t) => t.id), timed: settings.timed, adaptive: true }, true);
  };

  return (
    <div className="space-y-14">
      {/* ---------------------------------------------------------- abertura */}
      <section className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <h1 className="text-hero font-display font-bold text-ink">
            Simulado <span className="text-primary">Inteligente</span>
            <br />
            de Matemática
          </h1>
          <p className="mt-4 max-w-[52ch] text-h2 font-display font-medium leading-snug text-ink-soft">
            Geometria Espacial e Estatística
          </p>
          <p className="mt-2 text-body text-muted">2º ano do Ensino Médio · 10 questões por simulado, sempre diferentes.</p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <FigureView figure={{ kind: 'solid', solid: 'cone', dims: { r: '3 cm', h: '4 cm', g: '5 cm' } }} />
          <FigureView figure={{ kind: 'solid', solid: 'tronco-cone', dims: { R: '6 cm', r: '3 cm', h: '6 cm' } }} />
          <FigureView figure={{ kind: 'solid', solid: 'prisma-retangular', dims: { a: '8 cm', b: '4 cm', c: '5 cm' } }} />
        </div>
      </section>

      {/* ----------------------------------------------------- mesa de config */}
      {session ? (
        <Panel className="flex flex-wrap items-center gap-4 border-info/40 bg-info-soft p-4">
          <div className="min-w-[200px] flex-1">
            <p className="font-display font-bold text-ink">Simulado em andamento</p>
            <p className="text-sm text-ink-soft">
              {Object.values(session.answers).filter(Boolean).length} de {session.questions.length} questões respondidas.
            </p>
          </div>
          <Button variant="outline" onClick={onResume} icon={<Play size={17} aria-hidden />}>
            Retomar prova
          </Button>
        </Panel>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel className="p-5 sm:p-7">
          <h2 className="text-h2 font-display font-bold">Monte o seu simulado</h2>

          <div className="mt-5 space-y-6">
            <div>
              <p className="font-display font-semibold text-ink">Nível de dificuldade</p>
              <Segmented
                label="Nível de dificuldade"
                options={MODES}
                value={settings.mode}
                onChange={(mode) => setSettings((s) => ({ ...s, mode }))}
                className="mt-2"
              />
              <p className="mt-2 text-sm text-muted">{MODE_HELP[settings.mode]}</p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display font-semibold text-ink">Conteúdos avaliados</p>
                <Segmented
                  size="sm"
                  label="Atalhos de seleção de conteúdos"
                  value={shortcutFor(selected)}
                  onChange={(key) =>
                    setSettings((s) => ({
                      ...s,
                      topics:
                        key === 'all'
                          ? TOPICS.map((t) => t.id)
                          : key === 'geo'
                            ? TOPICS.filter((t) => t.group === 'Geometria espacial').map((t) => t.id)
                            : TOPICS.filter((t) => t.group === 'Estatística').map((t) => t.id),
                    }))
                  }
                  options={[
                    { value: 'all', label: 'Tudo' },
                    { value: 'geo', label: 'Geometria' },
                    { value: 'stat', label: 'Estatística' },
                  ]}
                />
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {TOPICS.map((topic, i) => (
                  <SelectTile
                    key={topic.id}
                    index={i + 1}
                    selected={selected.includes(topic.id)}
                    onToggle={() => toggleTopic(topic.id)}
                    title={topic.label}
                    meta={`${topic.group} · ${countFor(topic.id, selected)} questões`}
                    description={topic.blurb}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Switch
                checked={settings.timed}
                onChange={(timed) => setSettings((s) => ({ ...s, timed }))}
                label={settings.timed ? 'Com cronômetro' : 'Sem cronômetro'}
                description={
                  settings.timed
                    ? 'Mostra o tempo decorrido durante a prova. O tempo utilizado sempre sai no resultado.'
                    : 'Prova sem relógio na tela; o resultado ainda informa o tempo utilizado.'
                }
              />
              <div className="flex items-end">
                <Button size="lg" block onClick={start} icon={<Play size={18} aria-hidden />}>
                  Iniciar novo simulado
                </Button>
              </div>
            </div>
          </div>
        </Panel>

        {/* ------------------------------------------------------------ rail */}
        <div className="space-y-4">
          <Panel className="p-5">
            <h2 className="font-display text-h2 font-bold">Seu painel</h2>
            {summary.exams === 0 ? (
              <p className="mt-2 text-body text-ink-soft">
                Nenhum simulado registrado ainda. Sua nota, evolução e medalhas aparecem aqui depois da primeira prova.
              </p>
            ) : (
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                <Stat label="Simulados" value={String(summary.exams)} />
                <Stat label="Média das notas" value={summary.avgScore.toFixed(1).replace('.', ',')} />
                <Stat label="Maior nota" value={summary.best.toFixed(1).replace('.', ',')} tone="ok" />
                <Stat label="Pontos" value={String(summary.points)} tone="gold" />
                <Stat label="Aproveitamento" value={`${String(summary.accuracy).replace('.', ',')}%`} />
                <Stat label="Sequência atual" value={`${summary.streak} acertos`} tone="primary" />
              </dl>
            )}
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              <RailAction icon={BookOpen} label="Revisar conteúdo" hint="Fórmulas, figuras e exemplos resolvidos" onClick={() => onNavigate('revisao')} />
              <RailAction icon={History} label="Histórico de desempenho" hint={`${progress.exams.length} simulado(s) salvos`} onClick={() => onNavigate('historico')} />
              <RailAction icon={TrendingUp} label="Treinar questões que errei" hint="Novas questões dos assuntos com mais erros" onClick={train} />
            </div>
          </Panel>

          <Panel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display font-bold text-ink">Meta semanal</h2>
              <span className="text-sm text-muted tnum">
                {summary ? `${progress.goal.done}/${progress.goal.perWeek}` : ''}
              </span>
            </div>
            <Progress value={progress.goal.perWeek ? progress.goal.done / progress.goal.perWeek : 0} tone={progress.goal.done >= progress.goal.perWeek ? 'ok' : 'primary'} className="mt-3" />
            <p className="mt-2 text-sm text-muted">
              {progress.goal.done >= progress.goal.perWeek
                ? 'Meta da semana concluída. Dá para passar para o nível difícil.'
                : `Faltam ${Math.max(0, progress.goal.perWeek - progress.goal.done)} simulado(s) para cumprir a meta.`}
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Medal size={16} className="text-gold" aria-hidden />
              {progress.unlocked.length} de {ACHIEVEMENTS.length} conquistas liberadas
            </div>
          </Panel>
        </div>
      </section>

      {/* ------------------------------------------------- conteúdos do programa */}
      <section>
        <SectionTitle hint="Todo o programa do 2º ano, com correção comentada questão a questão.">
          O que cai no simulado
        </SectionTitle>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            {GROUPS.map((group) => (
              <article key={group.id} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center">
                <div>
                  <h3 className="font-display text-body font-bold uppercase tracking-wide text-primary">{group.id}</h3>
                  <ul className="mt-2 space-y-1.5">
                    {TOPICS.filter((t) => t.group === group.id).map((topic) => (
                      <li key={topic.id} className="text-body text-ink-soft">
                        <span className="font-semibold text-ink">{topic.label}:</span> {topic.blurb}
                      </li>
                    ))}
                  </ul>
                </div>
                <FigureView
                  figure={
                    group.id === 'Geometria espacial'
                      ? { kind: 'solid', solid: 'piramide', dims: { a: '6 cm', h: '8 cm', ap: '5 cm' } }
                      : {
                          kind: 'table',
                          title: 'Exemplo de tabela',
                          headers: ['Nota', 'Alunos'],
                          rows: [
                            ['5', '3'],
                            ['6', '7'],
                            ['7', '5'],
                            ['8', '2'],
                          ],
                          note: 'Formato usado nas questões de estatística.',
                        }
                  }
                />
              </article>
            ))}
          </div>

          <Panel className="p-5">
            <h3 className="font-display text-body font-bold">Como cada simulado é montado</h3>
            <ol className="mt-3 space-y-3">
              {[
                `O motor sorteia ${QUESTIONS_PER_EXAM} modelos entre os ${REGISTRY.length} disponíveis e combina cada um com valores, contextos, unidades e figuras novos.`,
                'As alternativas erradas vêm dos tropeços clássicos: diâmetro no lugar do raio, área no lugar de volume, média no lugar de mediana.',
                'Depois da entrega, cada questão ganha fórmula, substituição, resolução passo a passo, explicação dos erros e dica.',
                'Os assuntos com mais erros viram prioridade no treino seguinte, sempre com exercícios inéditos.',
              ].map((text, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary tnum">
                    {i + 1}
                  </span>
                  <MathText className="text-body text-ink-soft">{text}</MathText>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ListChecks size={15} aria-hidden /> {REGISTRY.length} modelos procedurais
              </span>
              <span className="inline-flex items-center gap-1.5">
                {settings.timed ? <Timer size={15} aria-hidden /> : <TimerOff size={15} aria-hidden />}
                {settings.timed ? 'cronômetro ativo' : 'cronômetro desligado'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CircleSlash size={15} aria-hidden /> 5 alternativas por questão
              </span>
            </div>
          </Panel>
        </div>
      </section>
      <Modal
        open={noHistory}
        onClose={() => setNoHistory(false)}
        title="Faça um simulado primeiro"
        footer={<Button onClick={() => setNoHistory(false)}>Entendi</Button>}
      >
        Ainda não há erros registrados para analisar. Assim que você terminar um simulado, o treino adaptativo gera 10
        questões inéditas priorizando os assuntos em que você mais errou.
      </Modal>
    </div>
  );
}

function shortcutFor(topics: TopicId[]): 'all' | 'geo' | 'stat' {
  const geo = TOPICS.filter((t) => t.group === 'Geometria espacial').map((t) => t.id);
  const stat = TOPICS.filter((t) => t.group === 'Estatística').map((t) => t.id);
  const same = (list: TopicId[]) => list.length === topics.length && list.every((t) => topics.includes(t));
  if (same(geo)) return 'geo';
  if (same(stat)) return 'stat';
  return 'all';
}

function countFor(id: TopicId, selected: TopicId[]) {
  return String(distributeTopics(selected).filter((t) => t === id).length);
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'ok' | 'gold' | 'primary' }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd
        className={cn(
          'font-display text-h2 font-bold tnum leading-tight',
          tone === 'ok' ? 'text-ok' : tone === 'gold' ? 'text-gold' : tone === 'primary' ? 'text-primary' : 'text-ink',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function RailAction({
  icon: Icon,
  label,
  hint,
  onClick,
}: {
  icon: typeof BookOpen;
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors duration-180 hover:bg-primary-soft"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-primary transition-colors duration-180 group-hover:bg-primary group-hover:text-on-primary">
        <Icon size={17} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block font-display font-semibold text-ink">{label}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
      <ArrowRight size={16} className="ml-auto shrink-0 text-muted transition-transform duration-180 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
    </button>
  );
}
