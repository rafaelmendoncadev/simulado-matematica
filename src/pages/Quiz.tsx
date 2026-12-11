import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Flag,
  NotebookPen,
  Save,
  SkipForward,
  Timer,
} from 'lucide-react';
import { Button, Modal, Panel, Progress } from '../components/ui';
import { FigureView } from '../components/FigureView';
import { MathText } from '../components/Math';
import { clock, cn } from '../lib/utils';
import { DIFFICULTY_LABEL, TOPIC_BY_ID } from '../types';
import type { ActiveSession } from '../store/storage';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function Quiz({
  session,
  setSession,
  onExit,
  onFinish,
  timed,
}: {
  session: ActiveSession;
  setSession: (next: ActiveSession | null) => void;
  onExit: () => void;
  onFinish: () => void;
  timed: boolean;
}) {
  const total = session.questions.length;
  const index = Math.min(session.index, total - 1);
  const question = session.questions[index]!;
  const [elapsed, setElapsed] = useState(() => Math.round((Date.now() - session.startedAt) / 1000));
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [showDraft, setShowDraft] = useState(true);
  const enterAt = useRef(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - session.startedAt) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [session.startedAt]);

  const patch = useCallback(
    (next: Partial<ActiveSession>) => setSession({ ...session, ...next }),
    [session, setSession],
  );

  const goTo = useCallback(
    (target: number) => {
      const prev = session.questions[index]!;
      const spent = Math.round((Date.now() - enterAt.current) / 1000);
      enterAt.current = Date.now();
      patch({
        index: Math.max(0, Math.min(total - 1, target)),
        secondsPerQuestion: { ...session.secondsPerQuestion, [prev.id]: (session.secondsPerQuestion[prev.id] ?? 0) + spent },
      });
    },
    [index, patch, session, total],
  );

  const answer = useCallback(
    (letter: string) => {
      patch({ answers: { ...session.answers, [question.id]: letter } });
    },
    [patch, question.id, session.answers],
  );

  const toggleFlag = useCallback(() => {
    const flagged = session.flagged.includes(question.id)
      ? session.flagged.filter((id) => id !== question.id)
      : [...session.flagged, question.id];
    patch({ flagged });
  }, [patch, question.id, session.flagged]);

  const finish = useCallback(() => {
    const prev = session.questions[index]!;
    const spent = Math.round((Date.now() - enterAt.current) / 1000);
    setSession({
      ...session,
      secondsPerQuestion: { ...session.secondsPerQuestion, [prev.id]: (session.secondsPerQuestion[prev.id] ?? 0) + spent },
    });
    window.setTimeout(onFinish, 40);
  }, [index, onFinish, session, setSession]);

  const blanks = useMemo(() => session.questions.filter((q) => !session.answers[q.id]).length, [session]);
  const answered = total - blanks;

  /* teclado: 1-5 responde, setas navegam, M marca */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      const key = event.key.toLowerCase();
      if (/[1-5]/.test(key)) {
        answer(LETTERS[Number(key) - 1]!);
        event.preventDefault();
      } else if (key === 'a' || key === 'b' || key === 'c' || key === 'd' || key === 'e') {
        answer(key.toUpperCase());
        event.preventDefault();
      } else if (key === 'arrowright') {
        goTo(index + 1);
      } else if (key === 'arrowleft') {
        goTo(index - 1);
      } else if (key === 'm') {
        toggleFlag();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, goTo, index, toggleFlag]);

  const topic = TOPIC_BY_ID.get(question.topic)!;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
      {/* ------------------------------------------------------------ coluna 1 */}
      <div>
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-surface-2 px-4 py-3">
            <p className="font-display font-bold text-ink">
              Questão <span className="tnum text-primary">{index + 1}</span>
              <span className="text-muted"> / {total}</span>
            </p>
            <p className="text-sm text-muted">
              {topic.label} · {DIFFICULTY_LABEL[question.difficulty]}
            </p>
            <p className="text-sm text-muted tnum">Respondidas {answered}/{total}</p>
            {timed ? (
              <p className="ml-auto inline-flex items-center gap-1.5 font-display font-semibold text-ink tnum">
                <Timer size={15} className="text-info" aria-hidden />
                {clock(elapsed)}
              </p>
            ) : null}
          </div>

          <Progress value={(index + 1) / total} className="h-1.5 rounded-none" />

          <div className="p-4 sm:p-6">
            <MathText className="block text-body leading-relaxed text-ink">{question.statement}</MathText>

            {question.figure ? (
              <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-3">
                <FigureView figure={question.figure} />
              </div>
            ) : null}

            <fieldset className="mt-5">
              <legend className="sr-only">Alternativas da questão {index + 1}</legend>
              <div className="space-y-2.5">
                {LETTERS.map((letter, i) => {
                  const option = question.options[i]!;
                  const checked = session.answers[question.id] === letter;
                  return (
                    <label
                      key={letter}
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-[background-color,border-color,box-shadow] duration-180 ease-[cubic-bezier(.22,1,.36,1)]',
                        checked
                          ? 'border-primary bg-primary-soft shadow-soft'
                          : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2',
                      )}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={letter}
                        checked={checked}
                        onChange={() => answer(letter)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          'grid h-8 w-8 shrink-0 place-items-center rounded-xl border font-display text-body font-bold transition-colors duration-180',
                          checked ? 'border-primary bg-primary text-on-primary' : 'border-line-strong text-ink-soft',
                        )}
                      >
                        {letter}
                      </span>
                      <MathText className="pt-1 text-body text-ink">{option.label}</MathText>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
              <Button variant="outline" onClick={() => goTo(index - 1)} disabled={index === 0} icon={<ChevronLeft size={18} aria-hidden />}>
                Anterior
              </Button>
              <Button onClick={() => goTo(index + 1)} disabled={index === total - 1} iconRight={<ChevronRight size={18} aria-hidden />}>
                Próxima
              </Button>
              <Button
                variant="ghost"
                onClick={() => goTo(index + 1)}
                disabled={index === total - 1}
                icon={<SkipForward size={17} aria-hidden />}
              >
                Pular
              </Button>
              <Button
                variant={session.flagged.includes(question.id) ? 'soft' : 'ghost'}
                onClick={toggleFlag}
                icon={<Flag size={16} aria-hidden />}
                aria-pressed={session.flagged.includes(question.id)}
              >
                {session.flagged.includes(question.id) ? 'Marcada para revisão' : 'Marcar para revisão'}
              </Button>
              <Button
                variant="danger"
                className="ml-auto"
                onClick={() => (blanks > 0 ? setConfirming(true) : finish())}
                icon={<Save size={17} aria-hidden />}
              >
                Finalizar simulado
              </Button>
            </div>
            <p className="mt-2 text-sm text-muted">
              Atalhos: teclas 1 a 5 (ou A a E) marcam a alternativa, setas navegam, M marca para revisão. As respostas só
              aparecem depois de finalizar.
            </p>
          </div>
        </Panel>
      </div>

      {/* ------------------------------------------------------------ coluna 2 */}
      <aside className="space-y-4">
        <Panel className="p-4">
          <h2 className="font-display font-bold text-ink">Navegação</h2>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {session.questions.map((q, i) => {
              const isAnswered = Boolean(session.answers[q.id]);
              const isFlagged = session.flagged.includes(q.id);
              const current = i === index;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={current ? 'true' : undefined}
                  aria-label={`Ir para a questão ${i + 1}${isAnswered ? ', respondida' : ', em branco'}${isFlagged ? ', marcada para revisão' : ''}`}
                  className={cn(
                    'relative grid h-11 place-items-center rounded-xl border font-display font-bold tnum transition-[background-color,border-color,color,transform] duration-180',
                    current
                      ? 'border-primary bg-primary text-on-primary'
                      : isAnswered
                        ? 'border-ok/50 bg-ok-soft text-ok'
                        : 'border-line bg-surface text-ink-soft hover:border-line-strong',
                  )}
                >
                  {i + 1}
                  {isFlagged ? (
                    <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-gold text-[10px] text-white">
                      <Flag size={9} aria-hidden />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-primary bg-primary" aria-hidden /> questão atual
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-ok/50 bg-ok-soft" aria-hidden /> respondida
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-line bg-surface" aria-hidden /> em branco
            </li>
          </ul>
          {session.flagged.length ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-gold-soft p-3 text-sm text-ink-soft">
              <Flag size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden />
              {session.flagged.length} questão(ões) marcadas para revisão antes de entregar.
            </p>
          ) : null}
        </Panel>

        <Panel className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-ink">Rascunho</h2>
            <button
              type="button"
              onClick={() => setShowDraft((v) => !v)}
              className="inline-flex items-center gap-1.5 text-sm text-primary transition-colors duration-180 hover:text-primary-strong"
              aria-expanded={showDraft}
            >
              <NotebookPen size={15} aria-hidden />
              {showDraft ? 'ocultar' : 'abrir'}
            </button>
          </div>
          {showDraft ? (
            <>
              <textarea
                value={session.draft}
                onChange={(e) => patch({ draft: e.target.value })}
                placeholder="Faça suas contas aqui. O rascunho fica salvo junto deste simulado."
                aria-label="Rascunho para cálculos e anotações"
                className="grid-paper mt-3 h-56 w-full resize-y rounded-xl border border-line bg-surface-2 p-3 text-body text-ink placeholder:text-muted/80"
              />
              <p className="mt-2 text-sm text-muted">
                <CircleDashed size={13} className="mr-1 inline" aria-hidden />
                Nada é enviado para correção: use apenas para organizar os cálculos.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Espaço de cálculos fechado. Abra de novo quando precisar.</p>
          )}
        </Panel>

        <Button variant="ghost" block onClick={() => setLeaving(true)}>
          Sair do simulado
        </Button>
      </aside>

      {/* ------------------------------------------------------------ diálogos */}
      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`${blanks} questão(ões) em branco`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Voltar e responder
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirming(false);
                finish();
              }}
            >
              Entregar mesmo assim
            </Button>
          </>
        }
      >
        Você ainda não respondeu {blanks} de {total} questões. Questões em branco contam como erro no aproveitamento e
        aparecem destacadas no gabarito comentado.
      </Modal>

      <Modal
        open={leaving}
        onClose={() => setLeaving(false)}
        title="Sair do simulado?"
        footer={
          <>
            <Button variant="outline" onClick={() => setLeaving(false)}>
              Continuar a prova
            </Button>
            <Button
              variant="soft"
              onClick={() => {
                setLeaving(false);
                onExit();
              }}
            >
              Sair e guardar
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setLeaving(false);
                setSession(null);
                onExit();
              }}
            >
              Descartar
            </Button>
          </>
        }
      >
        O simulado fica salvo neste navegador e pode ser retomado pelo botão "Retomar prova" na tela inicial. Gerar um
        novo simulado cria uma prova diferente e substitui esta.
      </Modal>
    </div>
  );
}
