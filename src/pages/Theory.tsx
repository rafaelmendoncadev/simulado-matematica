import { useState } from 'react';
import { AlertTriangle, Check, Lightbulb, PlayCircle } from 'lucide-react';
import { Button, Panel, SectionTitle } from '../components/ui';
import { FigureView } from '../components/FigureView';
import { MathTex, MathText } from '../components/Math';
import { THEORY } from '../content/theory';
import { TOPIC_BY_ID, TOPICS } from '../types';
import type { ExamConfig, TopicId } from '../types';
import { cn } from '../lib/utils';

export function Theory({ onStart }: { onStart: (config: ExamConfig) => void; settings: unknown }) {
  const [active, setActive] = useState<TopicId>(TOPICS[0]!.id);
  const section = THEORY.find((s) => s.topic === active)!;
  const topic = TOPIC_BY_ID.get(active)!;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-h2 font-display font-bold sm:text-[1.75rem]">Revisão de conteúdo</h1>
        <p className="mt-1 max-w-[68ch] text-body text-ink-soft">
          Fórmulas, figuras e exemplos resolvidos dos cinco assuntos do simulado. Use a aba do tema e depois treine só
          ele, com questões inéditas.
        </p>
        <div role="tablist" aria-label="Assuntos" className="mt-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
          {TOPICS.map((t) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={on}
                onClick={() => setActive(t.id)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 font-display text-sm font-semibold transition-[background-color,border-color,color] duration-180',
                  on
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                {t.short}
              </button>
            );
          })}
        </div>
      </section>

      <section role="tabpanel" aria-label={topic.label}>
        <Panel className="p-5 sm:p-6">
          <h2 className="text-h2 font-display font-bold">{topic.label}</h2>
          <p className="mt-1 max-w-[70ch] text-body text-ink-soft">{section.lead}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {section.keyPoints.map((k) => (
              <div key={k.title} className="rounded-2xl border border-line bg-surface-2 p-4">
                <h3 className="font-display font-bold text-ink">{k.title}</h3>
                <MathText className="mt-1 block text-body text-ink-soft">{k.text}</MathText>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      <section>
        <SectionTitle hint="Todas aparecem no gerador de questões.">Fórmulas do assunto</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {section.formulas.map((f) => (
            <Panel key={f.name} className="flex flex-col p-4">
              <h3 className="font-display font-bold text-ink">{f.name}</h3>
              <div className="my-3 rounded-xl bg-surface-2 px-3 py-4 text-center">
                <MathTex tex={f.tex} display />
              </div>
              <MathText className="mt-auto block text-sm text-muted">{f.when}</MathText>
            </Panel>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle hint="As medidas da figura são as mesmas do exemplo.">Ilustrações</SectionTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {section.figures.map((f) => (
            <Panel key={f.caption} className="p-4">
              <FigureView figure={f.figure} />
              <p className="mt-2 text-sm text-muted">{f.caption}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div>
          <SectionTitle>Exemplos resolvidos</SectionTitle>
          <div className="mt-4 space-y-4">
            {section.examples.map((ex) => (
              <Panel key={ex.title} className="p-5">
                <h3 className="font-display text-body font-bold text-primary">{ex.title}</h3>
                <MathText className="mt-1 block text-body text-ink">{ex.statement}</MathText>
                <ol className="mt-3 space-y-2 border-l-2 border-line pl-4">
                  {ex.steps.map((s, i) => (
                    <li key={i}>
                      <MathText className="block text-body text-ink-soft">{s}</MathText>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-ok-soft px-3 py-1.5 font-display text-sm font-bold text-ok">
                  <Check size={15} aria-hidden />
                  Resposta: <MathText>{ex.answer}</MathText>
                </p>
              </Panel>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 font-display font-bold text-ink">
              <AlertTriangle size={17} className="text-bad" aria-hidden />
              Tropeços mais comuns
            </h3>
            <ul className="mt-2 space-y-2 text-body text-ink-soft">
              {section.mistakes.map((m) => (
                <li key={m} className="flex gap-2.5">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bad" />
                  <MathText>{m}</MathText>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="border-gold/40 bg-gold-soft p-5">
            <h3 className="flex items-center gap-2 font-display font-bold text-ink">
              <Lightbulb size={17} className="text-gold" aria-hidden />
              Dica de estudo
            </h3>
            <MathText className="mt-1 block text-body text-ink-soft">{section.tip}</MathText>
          </Panel>

          <Panel className="p-5">
            <h3 className="font-display font-bold text-ink">Treinar este assunto</h3>
            <p className="mt-1 text-sm text-muted">Dez questões inéditas só de {topic.label.toLowerCase()}.</p>
            <Button
              className="mt-3"
              block
              onClick={() => onStart({ mode: 'misto', topics: [topic.id], timed: true })}
              icon={<PlayCircle size={18} aria-hidden />}
            >
              Gerar simulado de {topic.short}
            </Button>
          </Panel>
        </div>
      </section>
    </div>
  );
}
