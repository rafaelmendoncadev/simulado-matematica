import type { CSSProperties, ReactNode } from 'react';
import { fmt } from '../lib/utils';
import { MathText } from './Math';
import type { ChartFigure, TableFigure } from '../types';

const SERIES = ['var(--c-primary)', 'var(--c-info)', 'var(--c-gold)', 'var(--c-ok)', 'var(--c-bad)', 'var(--c-primary-strong)'];
const GRID = 'var(--c-line)';
const AXIS = 'var(--c-line-strong)';

/** Escala "bonita" para o eixo. */
function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) max = min + 1;
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(Math.abs(raw) || 1));
  const norm = raw / mag;
  const step = (norm > 5 ? 10 : norm > 2.5 ? 5 : norm > 2 ? 2.5 : norm > 1 ? 2 : 1) * mag;
  const start = Math.floor(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 0.5; v += step) out.push(Math.round(v * 1e6) / 1e6);
  if (out.length < 2) out.push(out[0]! + step);
  return out;
}

function ChartFrame({
  title,
  unit,
  children,
  height,
  aria,
}: {
  title: string;
  unit?: string;
  children: ReactNode;
  height: number;
  aria: string;
}) {
  return (
    <figure className="my-1">
      <svg viewBox={`0 0 640 ${height}`} role="img" aria-label={aria} className="h-auto w-full">
        <title>{aria}</title>
        {children}
      </svg>
      <figcaption className="mt-1 text-sm text-muted">
        <MathText>{title + (unit ? ` · unidade: ${unit}` : '')}</MathText>
      </figcaption>
    </figure>
  );
}

/* =========================================================================
   Barras horizontais e colunas verticais
   ========================================================================= */

function Bars({ figure, horizontal }: { figure: ChartFigure; horizontal: boolean }) {
  const values = figure.data.map((d) => d.value);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const ticks = niceTicks(Math.min(0, min), max, 4);
  const axisMax = ticks[ticks.length - 1]!;
  const axisMin = ticks[0]!;
  const W = 640;
  const H = horizontal ? Math.max(200, figure.data.length * 52 + 64) : 268;
  const padL = horizontal ? 132 : 54;
  const padR = 26;
  const padT = 18;
  const padB = horizontal ? 42 : 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const zero = padT + plotH * (axisMax / (axisMax - axisMin));
  const scale = (v: number) => (v / (axisMax - axisMin)) * plotH;

  const aria = `Gráfico de ${horizontal ? 'barras' : 'colunas'}: ${figure.data
    .map((d) => `${d.label} ${fmt(d.value, 1)}`)
    .join(', ')}. ${figure.unit ? 'Unidade ' + figure.unit : ''}`;

  return (
    <ChartFrame title={figure.title} unit={figure.unit} height={H} aria={aria}>
      {horizontal ? (
        <g>
          {ticks.map((t) => {
            const x = padL + plotW * ((t - axisMin) / (axisMax - axisMin));
            return (
              <g key={t}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke={GRID} strokeWidth={1} />
                <text x={x} y={padT + plotH + 20} textAnchor="middle" fontSize={13} fill="var(--c-muted)">
                  {fmt(t, 1)}
                </text>
              </g>
            );
          })}
          {figure.data.map((d, i) => {
            const y = padT + i * (plotH / figure.data.length);
            const barH = (plotH / figure.data.length) * 0.62;
            const w = Math.abs(scale(d.value)) * (plotW / plotH);
            const x0 = d.value >= 0 ? padL + plotW * ((0 - axisMin) / (axisMax - axisMin)) : padL + plotW * ((d.value - axisMin) / (axisMax - axisMin));
            return (
              <g key={d.label}>
                <text x={padL - 12} y={y + barH / 2 + 5} textAnchor="end" fontSize={14} fontWeight={600} fill="var(--c-ink)">
                  {d.label}
                </text>
                <rect
                  x={x0}
                  y={y + (plotH / figure.data.length - barH) / 2}
                  width={Math.max(3, w)}
                  height={barH}
                  rx={6}
                  fill={figure.highlight === i ? SERIES[1] : SERIES[0]}
                  opacity={figure.highlight === i ? 1 : 0.88}
                  className="anim-sweep"
                  style={{ animationDelay: `${i * 60}ms` }}
                />
                <text
                  x={x0 + Math.max(3, w) + 8}
                  y={y + (plotH / figure.data.length - barH) / 2 + barH / 2 + 5}
                  fontSize={14}
                  fontWeight={700}
                  fill="var(--c-ink)"
                >
                  {fmt(d.value, 1)}
                  {d.extra ? ` · ${d.extra}` : ''}
                </text>
              </g>
            );
          })}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={AXIS} strokeWidth={1.5} />
          {axisMin < 0 && <line x1={padL + plotW * ((0 - axisMin) / (axisMax - axisMin))} y1={padT} x2={padL + plotW * ((0 - axisMin) / (axisMax - axisMin))} y2={padT + plotH} stroke={AXIS} strokeWidth={1.5} />}
        </g>
      ) : (
        <g>
          {ticks.map((t) => {
            const y = padT + plotH - scale(t) - (axisMin < 0 ? scale(axisMin) : 0);
            const yy = padT + plotH * (1 - (t - axisMin) / (axisMax - axisMin));
            void y;
            return (
              <g key={t}>
                <line x1={padL} y1={yy} x2={padL + plotW} y2={yy} stroke={GRID} strokeWidth={1} />
                <text x={padL - 10} y={yy + 4} textAnchor="end" fontSize={13} fill="var(--c-muted)">
                  {fmt(t, 1)}
                </text>
              </g>
            );
          })}
          {figure.data.map((d, i) => {
            const slot = plotW / figure.data.length;
            const barW = slot * 0.56;
            const x = padL + i * slot + (slot - barW) / 2;
            const h = Math.abs(scale(d.value));
            const y = d.value >= 0 ? zero - h : zero;
            return (
              <g key={d.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(3, h)}
                  rx={7}
                  fill={figure.highlight === i ? SERIES[1] : SERIES[0]}
                  opacity={0.9}
                  className="anim-rise"
                  style={{ animationDelay: `${i * 70}ms` }}
                />
                <text x={x + barW / 2} y={y - 8} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--c-ink)">
                  {fmt(d.value, 1)}
                </text>
                <text x={x + barW / 2} y={padT + plotH + 22} textAnchor="middle" fontSize={13.5} fill="var(--c-ink-soft)">
                  {d.label}
                </text>
                {d.extra ? (
                  <text x={x + barW / 2} y={padT + plotH + 40} textAnchor="middle" fontSize={12.5} fill="var(--c-muted)">
                    {d.extra}
                  </text>
                ) : null}
              </g>
            );
          })}
          <line x1={padL} y1={zero} x2={padL + plotW} y2={zero} stroke={AXIS} strokeWidth={1.5} />
        </g>
      )}
    </ChartFrame>
  );
}

/* =========================================================================
   Linhas
   ========================================================================= */

function LineChart({ figure }: { figure: ChartFigure }) {
  const values = figure.data.map((d) => d.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const ticks = niceTicks(Math.min(0, min), max, 4);
  const axisMax = ticks[ticks.length - 1]!;
  const axisMin = ticks[0]!;
  const W = 640;
  const H = 268;
  const padL = 56;
  const padR = 24;
  const padT = 20;
  const padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xAt = (i: number) => padL + (plotW * i) / Math.max(1, figure.data.length - 1);
  const yAt = (v: number) => padT + plotH * (1 - (v - axisMin) / (axisMax - axisMin));
  const line = figure.data.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)} ${yAt(d.value)}`).join(' ');
  const area = `${line}L${xAt(figure.data.length - 1)} ${yAt(axisMin)}L${xAt(0)} ${yAt(axisMin)}Z`;
  const aria = `Gráfico de linhas: ${figure.data.map((d) => `${d.label} ${fmt(d.value, 1)}`).join(', ')}.`;

  return (
    <ChartFrame title={figure.title} unit={figure.unit} height={H} aria={aria}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} y1={yAt(t)} x2={padL + plotW} y2={yAt(t)} stroke={GRID} strokeWidth={1} />
          <text x={padL - 10} y={yAt(t) + 4} textAnchor="end" fontSize={13} fill="var(--c-muted)">
            {fmt(t, 1)}
          </text>
        </g>
      ))}
      {min < 0 && <line x1={padL} y1={yAt(0)} x2={padL + plotW} y2={yAt(0)} stroke={AXIS} strokeWidth={1.5} />}
      <path d={area} fill="var(--c-primary)" opacity={0.1} />
      <path d={line} fill="none" stroke="var(--c-primary)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" className="anim-draw" style={{ '--dash': '1400px' } as CSSProperties} />
      {figure.data.map((d, i) => (
        <g key={d.label}>
          <circle cx={xAt(i)} cy={yAt(d.value)} r={5.5} fill="var(--c-surface)" stroke="var(--c-primary)" strokeWidth={3} />
          <text x={xAt(i)} y={yAt(d.value) - 14} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--c-ink)">
            {fmt(d.value, 1)}
          </text>
          <text x={xAt(i)} y={padT + plotH + 24} textAnchor="middle" fontSize={13.5} fill="var(--c-ink-soft)">
            {d.label}
          </text>
        </g>
      ))}
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={AXIS} strokeWidth={1.5} />
    </ChartFrame>
  );
}

/* =========================================================================
   Setores
   ========================================================================= */

function PieChart({ figure }: { figure: ChartFigure }) {
  const total = figure.data.reduce((s, d) => s + d.value, 0) || 1;
  const cx = 150;
  const cy = 140;
  const rad = 108;
  let angle = -Math.PI / 2;
  const slices = figure.data.map((d, i) => {
    const span = (d.value / total) * Math.PI * 2;
    const start = angle;
    const end = angle + span;
    angle = end;
    const large = span > Math.PI ? 1 : 0;
    const p1 = [cx + rad * Math.cos(start), cy + rad * Math.sin(start)];
    const p2 = [cx + rad * Math.cos(end), cy + rad * Math.sin(end)];
    const mid = (start + end) / 2;
    return {
      d,
      i,
      path: `M${cx} ${cy}L${p1[0]} ${p1[1]}A${rad} ${rad} 0 ${large} 1 ${p2[0]} ${p2[1]}Z`,
      labelPos: [cx + rad * 0.62 * Math.cos(mid), cy + rad * 0.62 * Math.sin(mid)],
      pct: (d.value / total) * 100,
    };
  });
  const aria = `Gráfico de setores: ${figure.data.map((d) => `${d.label} ${fmt(d.value, 1)}`).join(', ')}. Total ${fmt(total, 1)}.`;

  return (
    <ChartFrame title={figure.title} unit={figure.unit} height={296} aria={aria}>
      <circle cx={cx} cy={cy} r={rad + 4} fill="none" stroke={GRID} />
      {slices.map((s) => (
        <g key={s.d.label}>
          <path
            d={s.path}
            fill={SERIES[s.i % SERIES.length]}
            opacity={figure.highlight === s.i ? 1 : 0.85}
            stroke="var(--c-surface)"
            strokeWidth={figure.highlight === s.i ? 4 : 2}
          />
          {s.pct >= 7 ? (
            <text
              x={s.labelPos[0]}
              y={s.labelPos[1]}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill="var(--c-on-primary)"
              stroke="var(--c-primary-strong)"
              strokeWidth={0.4}
              paintOrder="stroke"
            >
              {fmt(s.pct, 0)}%
            </text>
          ) : null}
        </g>
      ))}
      <g>
        {figure.data.map((d, i) => (
          <g key={d.label}>
            <rect x={316} y={54 + i * 40} width={16} height={16} rx={4} fill={SERIES[i % SERIES.length]} />
            <text x={342} y={67 + i * 40} fontSize={14.5} fontWeight={600} fill="var(--c-ink)">
              {d.label}
            </text>
            <text x={632} y={67 + i * 40} textAnchor="end" fontSize={14} fill="var(--c-ink-soft)">
              {fmt(d.value, 1)}
              {d.extra ? ` · ${d.extra}` : ''}
            </text>
          </g>
        ))}
      </g>
    </ChartFrame>
  );
}

/* =========================================================================
   Tabela
   ========================================================================= */

export function Table({ figure }: { figure: TableFigure }) {
  return (
    <figure className="my-1">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[300px] border-collapse text-sm">
          <caption className="caption-bottom pt-2 text-sm text-muted">{figure.title}</caption>
          <thead>
            <tr>
              {figure.headers.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="border-b-2 border-line-strong px-3 py-2 text-start font-display font-semibold text-ink"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {figure.rows.map((row, i) => (
              <tr
                key={row.join('|') + i}
                className={
                  figure.highlightRow === i
                    ? 'bg-primary-soft'
                    : i % 2
                      ? 'bg-surface-2'
                      : 'bg-surface'
                }
              >
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="border-b border-line px-3 py-2 text-start font-semibold text-ink">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="border-b border-line px-3 py-2 text-start tnum text-ink-soft">
                      {cell === '?' ? <span className="font-bold text-primary">?</span> : cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {figure.note ? (
        <figcaption className="mt-1 text-sm text-muted">
          <MathText>{figure.note}</MathText>
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Despacha a figura de dados estatísticos. */
export function DataArt({ figure }: { figure: ChartFigure }) {
  if (figure.kind === 'pie') return <PieChart figure={figure} />;
  if (figure.kind === 'line') return <LineChart figure={figure} />;
  return <Bars figure={figure} horizontal={figure.kind === 'bar'} />;
}
