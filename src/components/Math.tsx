import { cn } from '../lib/utils';
import { mathToHtml, renderTex } from '../lib/tex';

/** Texto com matemática inline ($...$) renderizada por KaTeX. */
export function MathText({ children, className }: { children: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: mathToHtml(children) }} />;
}

/** Fórmula isolada (bloco). */
export function MathTex({ tex, display = false, className }: { tex: string; display?: boolean; className?: string }) {
  return (
    <span
      className={cn(display && 'math-block block', 'inline-block', className)}
      dangerouslySetInnerHTML={{ __html: renderTex(tex, display) }}
    />
  );
}
