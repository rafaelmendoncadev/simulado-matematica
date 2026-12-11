import katex from 'katex';

const CURRENCY = 'R$';
const SENTINEL = '\u241f'; // símbolo de unidade de informação, nunca aparece no texto

export interface Segment {
  type: 'text' | 'math';
  value: string;
}

/**
 * Divide um texto em trechos de texto corrente e matemática inline ($...$).
 * "R$ 20" não abre matemática: a cifra de moeda é protegida antes da análise.
 */
export function splitMath(input: string): Segment[] {
  const text = input.split(CURRENCY).join(SENTINEL);
  const segments: Segment[] = [];
  let buffer = '';
  let inMath = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === '$') {
      segments.push({ type: inMath ? 'math' : 'text', value: buffer });
      buffer = '';
      inMath = !inMath;
      continue;
    }
    buffer += ch;
  }
  segments.push({ type: 'text', value: buffer });
  return segments
    .map((s) => ({ ...s, value: s.value.split(SENTINEL).join(CURRENCY) }))
    .filter((s) => s.value.length > 0);
}

/** Renderiza LaTeX com KaTeX, sem quebrar a página em caso de erro. */
export function renderTex(tex: string, display = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      output: 'html',
    });
  } catch {
    return `<code>${tex.replace(/[<>&]/g, '')}</code>`;
  }
}

/** Converte um trecho com $...$ em HTML pronto (matemática + texto escapeado). */
export function mathToHtml(input: string): string {
  return splitMath(input)
    .map((seg) =>
      seg.type === 'math'
        ? renderTex(seg.value)
        : seg.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    )
    .join('');
}
