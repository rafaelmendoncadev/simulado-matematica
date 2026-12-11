import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  BookOpen,
  Calculator,
  ChartLine,
  Check,
  History,
  Home as HomeIcon,
  Medal,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { Home } from './pages/Home';
import { Quiz } from './pages/Quiz';
import { Results } from './pages/Results';
import { Theory } from './pages/Theory';
import { HistoryPage } from './pages/History';
import { Achievements } from './pages/Achievements';
import { Button } from './components/ui';
import { generateExam } from './engine/generator';
import { commitExam, loadActive, loadLast, loadProgress, loadSettings, saveActive, saveLast, saveProgress, saveSettings, type ActiveSession } from './store/storage';
import { TOPICS } from './types';
import type { ExamConfig, ExamRecord, Progress, Question, Settings } from './types';
import { cn } from './lib/utils';

type Route = 'inicio' | 'simulado' | 'resultado' | 'revisao' | 'historico' | 'conquistas';

const ROUTES: Route[] = ['inicio', 'simulado', 'resultado', 'revisao', 'historico', 'conquistas'];

function routeFromHash(): Route {
  const raw = window.location.hash.replace('#/', '').replace('#', '');
  return (ROUTES as string[]).includes(raw) ? (raw as Route) : 'inicio';
}

const NAV: { route: Route; label: string; icon: typeof HomeIcon }[] = [
  { route: 'inicio', label: 'Início', icon: HomeIcon },
  { route: 'revisao', label: 'Revisar conteúdo', icon: BookOpen },
  { route: 'historico', label: 'Histórico', icon: History },
  { route: 'conquistas', label: 'Conquistas', icon: Medal },
];

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [session, setSession] = useState<ActiveSession | null>(() => loadActive());
  const [lastExam, setLastExam] = useState<{ record: ExamRecord; questions: Question[] } | null>(() => loadLast());
  const [route, setRoute] = useState<Route>(() => routeFromHash());
  const [toast, setToast] = useState<{ title: string; items: string[] } | null>(null);
  const toastTimer = useRef<number | null>(null);

  /* tema */
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#060d1c' : '#eaf0fa');
  }, [settings.theme]);

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveProgress(progress), [progress]);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((next: Route) => {
    window.location.hash = `#/${next}`;
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const notify = useCallback((title: string, items: string[]) => {
    setToast({ title, items });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 7000);
  }, []);

  const startExam = useCallback(
    (config: ExamConfig, adaptive = false) => {
      const report = generateExam(
        config,
        progress.used,
        Math.floor(Math.random() * 2 ** 31),
        adaptive
          ? {
              topicWeights: adaptiveTopicWeights(progress),
              difficultyWeights: { facil: 0.4, intermediario: 1, dificil: 1.1 },
            }
          : undefined,
      );
      if (report.issues.length && import.meta.env.DEV) {
        console.warn('[simulado] questões descartadas na geração:', report.issues.slice(0, 8));
      }
      const fresh: ActiveSession = {
        config,
        questions: report.questions,
        index: 0,
        answers: Object.fromEntries(report.questions.map((q) => [q.id, null])),
        flagged: [],
        startedAt: Date.now(),
        secondsPerQuestion: {},
        draft: '',
        seed: report.seed,
      };
      setSession(fresh);
      saveActive(fresh);
      go('simulado');
    },
    [go, progress],
  );

  const finishExam = useCallback(
    (active: ActiveSession) => {
      const totalSeconds = Math.max(1, Math.round((Date.now() - active.startedAt) / 1000));
      const outcome = commitExam(progress, {
        config: active.config,
        questions: active.questions,
        answers: active.answers,
        secondsPerQuestion: active.secondsPerQuestion,
        totalSeconds,
      });
      setProgress(outcome.progress);
      setLastExam({ record: outcome.record, questions: active.questions });
      saveLast({ record: outcome.record, questions: active.questions });
      setSession(null);
      saveActive(null);
      go('resultado');
      if (outcome.unlocked.length) {
        notify(
          outcome.unlocked.length === 1 ? 'Conquista desbloqueada' : 'Conquistas desbloqueadas',
          outcome.unlocked.map((u) => `${u.name} (+${u.bonus} pts)`),
        );
      }
    },
    [go, notify, progress],
  );

  const updateSession = useCallback((next: ActiveSession | null) => {
    setSession(next);
    saveActive(next);
  }, []);

  const clearAll = useCallback(() => {
    setProgress({ ...loadProgress(), exams: [], points: 0, bestScore: 0, bestStreak: 0, questionsAnswered: 0, questionsCorrect: 0, used: [], mistakes: {}, unlocked: [], streak: 0, lastExamDay: null });
    try {
      localStorage.removeItem('simulado.mat.progress.v1');
    } catch {
      /* noop */
    }
    setLastExam(null);
    saveLast(null);
    notify('Histórico apagado', ['Seu desempenho recomeça do zero.']);
  }, [notify]);

  const shell = route !== 'simulado';

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Pular para o conteúdo
      </a>

      <header
        className={cn(
          'sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-200',
          shell ? 'border-line bg-paper/85' : 'border-transparent bg-paper/70',
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => go('inicio')}
            className="group flex items-center gap-2.5 text-start"
            aria-label="Ir para o início"
          >
            <Mark />
            <span className="font-display text-[1.0625rem] font-bold leading-none tracking-tight text-ink">
              Simulado de Matemática
              <span className="mt-0.5 block text-sm font-medium text-muted">Geometria Espacial · Estatística</span>
            </span>
          </button>

          {shell ? (
            <nav aria-label="Seções" className="ml-auto hidden items-center gap-1 md:flex">
              {NAV.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => go(item.route)}
                  aria-current={route === item.route ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-180',
                    route === item.route ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-surface hover:text-ink',
                  )}
                >
                  <item.icon size={16} aria-hidden />
                  {item.label}
                </button>
              ))}
            </nav>
          ) : (
            <div className="ml-auto hidden text-sm text-muted md:block">Responda com calma: o gabarito aparece no final.</div>
          )}

          <button
            type="button"
            onClick={() => setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}
            className={cn(
              'grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink-soft',
              'transition-colors duration-200 hover:border-primary hover:text-primary md:ml-0 ml-auto',
            )}
            aria-label={settings.theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
          >
            {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {shell ? (
          <nav aria-label="Seções (celular)" className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 no-scrollbar md:hidden">
            {NAV.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route)}
                aria-current={route === item.route ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-180',
                  route === item.route ? 'bg-primary-soft text-primary' : 'text-ink-soft',
                )}
              >
                <item.icon size={15} aria-hidden />
                {item.label}
              </button>
            ))}
          </nav>
        ) : null}
      </header>

      <main id="conteudo" className="mx-auto w-full max-w-[1180px] px-4 pb-20 pt-6 sm:px-6">
        {route === 'inicio' ? (
          <Home
            settings={settings}
            setSettings={setSettings}
            progress={progress}
            session={session}
            onStart={startExam}
            onResume={() => go('simulado')}
            onNavigate={go}
          />
        ) : null}

        {route === 'simulado' && session ? (
          <Quiz
            session={session}
            setSession={updateSession}
            onExit={() => go('inicio')}
            onFinish={() => session && finishExam(session)}
            timed={session.config.timed}
          />
        ) : null}

        {route === 'simulado' && !session ? (
          <EmptyState
            title="Nenhum simulado em andamento"
            body="Escolha a dificuldade e os assuntos para gerar 10 questões inéditas."
            action={<Button onClick={() => go('inicio')}>Ir para o início</Button>}
          />
        ) : null}

        {route === 'resultado' && lastExam ? (
          <Results
            record={lastExam.record}
            questions={lastExam.questions}
            progress={progress}
            onRestart={(config) => startExam(config)}
            onTrain={() =>
              startExam(
                { mode: 'misto', topics: TOPICS.map((t) => t.id), timed: settings.timed, adaptive: true },
                true,
              )
            }
            onNavigate={go}
          />
        ) : null}

        {route === 'resultado' && !lastExam ? (
          <EmptyState
            title="Faça um simulado para ver o resultado"
            body="O painel de correção mostra nota, aproveitamento por assunto e o gabarito comentado."
            action={<Button onClick={() => go('inicio')}>Iniciar novo simulado</Button>}
          />
        ) : null}

        {route === 'revisao' ? <Theory onStart={startExam} settings={settings} /> : null}
        {route === 'historico' ? (
          <HistoryPage
            progress={progress}
            setProgress={setProgress}
            onClear={clearAll}
            onNavigate={go}
            onTrain={() =>
              startExam({ mode: 'misto', topics: TOPICS.map((t) => t.id), timed: settings.timed, adaptive: true }, true)
            }
          />
        ) : null}
        {route === 'conquistas' ? <Achievements progress={progress} onNavigate={go} /> : null}
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <Calculator size={15} aria-hidden /> Motor procedural no navegador, sem cadastro e sem servidor.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ChartLine size={15} aria-hidden /> Resultados guardados apenas neste dispositivo (LocalStorage).
          </span>
          <span className="ml-auto">2º ano do Ensino Médio</span>
        </div>
      </footer>

      {toast ? (
        <div role="status" className="anim-rise fixed bottom-5 right-5 z-40 w-[min(92vw,22rem)] rounded-card border border-gold/40 bg-surface p-4 shadow-lift">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-soft text-gold">
              <Medal size={18} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-display font-bold text-ink">{toast.title}</p>
              <ul className="mt-1 space-y-0.5 text-sm text-ink-soft">
                {toast.items.map((i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Check size={14} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" onClick={() => setToast(null)} aria-label="Fechar aviso" className="ml-auto text-muted transition-colors duration-180 hover:text-ink">
              <X size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function adaptiveTopicWeights(progress: Progress): Partial<Record<string, number>> {
  const weights: Record<string, number> = {};
  const perTopic = new Map<string, { wrong: number; total: number }>();
  for (const exam of progress.exams) {
    for (const [topic, stat] of Object.entries(exam.byTopic)) {
      const cur = perTopic.get(topic) ?? { wrong: 0, total: 0 };
      perTopic.set(topic, { wrong: cur.wrong + (stat.total - stat.correct), total: cur.total + stat.total });
    }
  }
  for (const topic of TOPICS) {
    const stat = perTopic.get(topic.id);
    weights[topic.id] = stat && stat.total ? Math.max(0.15, 1 - stat.wrong === 0 ? 1 : stat.wrong / stat.total + 0.2) : 0.35;
  }
  return weights as Partial<Record<string, number>>;
}

function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="10" fill="var(--c-primary)" />
      <path d="M8 23 L16 8 L24 23" fill="none" stroke="var(--c-on-primary)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M11 17.5 H21" stroke="var(--c-info)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <section className="mx-auto mt-10 max-w-xl rounded-card border border-line bg-surface p-8 text-center shadow-soft">
      <h2 className="text-h2 font-display font-bold">{title}</h2>
      <p className="mt-2 text-body text-ink-soft">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </section>
  );
}
