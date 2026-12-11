import type { CSSProperties } from 'react';
import { MathText } from './Math';
import type { DimKey, SolidFigure } from '../types';

const LINE = 'var(--c-primary)';
const SOFT = 'var(--c-primary-soft)';
const HINT = 'var(--c-info)';

function Label({
  x,
  y,
  children,
  anchor = 'middle',
  tone = 'ink',
}: {
  x: number;
  y: number;
  children: string;
  anchor?: 'start' | 'middle' | 'end';
  tone?: 'ink' | 'info';
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={14}
      fontWeight={600}
      fontFamily="'Space Grotesk', sans-serif"
      fill={tone === 'info' ? HINT : 'var(--c-ink)'}
      stroke="var(--c-surface)"
      strokeWidth={5}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {children}
    </text>
  );
}

function Hidden({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={LINE} strokeWidth={1.4} strokeDasharray="5 5" opacity={0.55} />;
}

function Face({ d, opacity = 0.5 }: { d: string; opacity?: number }) {
  return <path d={d} fill={SOFT} stroke="none" opacity={opacity} />;
}

function Edge({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" className="anim-draw" style={{ '--dash': '620' } as CSSProperties} />;
}

function Measure({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={HINT} strokeWidth={1.6} strokeDasharray="4 4" />;
}

/* =========================================================================
   Prismas
   ========================================================================= */

function RectPrism({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const A = [62, 198];
  const B = [204, 198];
  const C = [204, 104];
  const D = [62, 104];
  const dx = 54;
  const dy = -38;
  const back = (p: number[]) => [p[0] + dx, p[1] + dy];
  const [A2, B2, C2, D2] = [A, B, C, D].map(back);
  return (
    <g>
      <Face d={`M${D}L${C}L${C2}L${D2}Z`} opacity={0.42} />
      <Face d={`M${B}L${C}L${C2}L${B2}Z`} opacity={0.6} />
      <Face d={`M${A}L${B}L${C}L${D}Z`} opacity={0.28} />
      <Hidden d={`M${A}L${A2}M${A2}L${B2}M${A2}L${D2}`} />
      <Edge d={`M${A}L${B}L${C}L${D}Z`} />
      <Edge d={`M${D}L${D2}M${C}L${C2}M${B}L${B2}`} />
      <Edge d={`M${D2}L${C2}L${B2}`} />
      {dims.a && <Label x={(A[0] + B[0]) / 2} y={222}>{dims.a}</Label>}
      {dims.b && <Label x={B[0] + dx / 2 + 6} y={B[1] + dy / 2 + 16}>{dims.b}</Label>}
      {dims.c && <Label x={C[0] + 10} y={(B[1] + C[1]) / 2} anchor="start">{dims.c}</Label>}
    </g>
  );
}

function TriangularPrism({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const A = [64, 202];
  const B = [176, 202];
  const C = [120, 92];
  const dx = 62;
  const dy = -30;
  const [A2, B2, C2] = [A, B, C].map((p) => [p[0] + dx, p[1] + dy]);
  return (
    <g>
      <Face d={`M${C}L${B}L${B2}L${C2}Z`} opacity={0.5} />
      <Face d={`M${A}L${B}L${C}Z`} opacity={0.3} />
      <Face d={`M${A2}L${B2}L${C2}Z`} opacity={0.18} />
      <Hidden d={`M${A}L${A2}M${A2}L${C2}`} />
      <Edge d={`M${A}L${B}L${C}Z`} />
      <Edge d={`M${B}L${B2}M${C}L${C2}M${A2}L${B2}L${C2}`} />
      {dims.a && <Label x={(A[0] + B[0]) / 2} y={224}>{dims.a}</Label>}
      {dims.b && (
        <>
          <Measure d={`M${C}L120 202`} />
          <Label x={126} y={150} anchor="start" tone="info">{dims.b}</Label>
        </>
      )}
      {dims.c && <Label x={(B[0] + B2![0]) / 2 + 12} y={(B[1] + B2![1]) / 2 + 14}>{dims.c}</Label>}
    </g>
  );
}

function HexPrism({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const cx = 122;
  const cy = 152;
  const rad = 58;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const ang = (Math.PI / 180) * (60 * i - 30);
    return [Math.round(cx + rad * Math.cos(ang)), Math.round(cy + rad * Math.sin(ang))] as [number, number];
  });
  const dx = 62;
  const dy = -30;
  const back = pts.map(([x, y]) => [x + dx, y + dy]);
  const path = (list: number[][]) => `M${list.map((p) => p.join(' ')).join('L')}Z`;
  const apEnd: [number, number] = [cx + rad * Math.cos(0) * 0.87, cy + rad * Math.sin(0) * 0.87];
  const aMid: [number, number] = [(pts[2]![0] + pts[3]![0]) / 2, (pts[2]![1] + pts[3]![1]) / 2];
  const cMid: [number, number] = [(pts[1]![0] + back[1]![0]) / 2, (pts[1]![1] + back[1]![1]) / 2];
  return (
    <g>
      <Face d={path(back)} opacity={0.18} />
      <Face d={path(pts)} opacity={0.32} />
      <Face d={`M${pts[0]}L${back[0]}L${back[1]}L${pts[1]}Z`} opacity={0.45} />
      <Hidden d={`M${pts[3]}L${back[3]}M${pts[4]}L${back[4]}M${back[3]}L${back[4]}M${back[4]}L${back[5]}`} />
      <Edge d={path(pts)} />
      <Edge d={`M${pts[5]}L${back[5]}M${pts[0]}L${back[0]}M${pts[1]}L${back[1]}M${pts[2]}L${back[2]}`} />
      <Edge d={`M${back[5]}L${back[0]}L${back[1]}L${back[2]}`} />
      {dims.a && <Label x={aMid[0]} y={aMid[1] + 20}>{dims.a}</Label>}
      {dims.ap && (
        <>
          <Measure d={`M${cx} ${cy}L${apEnd[0]} ${apEnd[1]}`} />
          <circle cx={cx} cy={cy} r={3} fill={HINT} />
          <Label x={(cx + apEnd[0]) / 2} y={cy - 8} tone="info">
            {dims.ap}
          </Label>
        </>
      )}
      {dims.c && <Label x={cMid[0] + 16} y={cMid[1]} anchor="start">{dims.c}</Label>}
    </g>
  );
}

/* =========================================================================
   Cilindro
   ========================================================================= */

function Cylinder({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const cx = 160;
  const top = 74;
  const bottom = 182;
  const rx = 74;
  const ry = 24;
  return (
    <g>
      <path d={`M${cx - rx} ${top}A${rx} ${ry} 0 0 0 ${cx + rx} ${top}`} fill={SOFT} opacity={0.35} stroke="none" />
      <path
        d={`M${cx - rx} ${top}L${cx - rx} ${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}L${cx + rx} ${top}`}
        fill={SOFT}
        opacity={0.22}
        stroke="none"
      />
      <Hidden d={`M${cx - rx} ${bottom}A${rx} ${ry} 0 0 1 ${cx + rx} ${bottom}`} />
      <Edge d={`M${cx - rx} ${top}A${rx} ${ry} 0 1 0 ${cx + rx} ${top}A${rx} ${ry} 0 1 0 ${cx - rx} ${top}`} />
      <Edge d={`M${cx - rx} ${top}L${cx - rx} ${bottom}M${cx + rx} ${top}L${cx + rx} ${bottom}`} />
      <Edge d={`M${cx - rx} ${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}`} />
      {dims.r && (
        <>
          <Measure d={`M${cx} ${bottom}L${cx + rx} ${bottom}`} />
          <circle cx={cx} cy={bottom} r={3} fill={HINT} />
          <Label x={cx + rx / 2} y={bottom - 8} tone="info">{dims.r}</Label>
        </>
      )}
      {dims.d && (
        <>
          <Measure d={`M${cx - rx} ${bottom}L${cx + rx} ${bottom}`} />
          <Label x={cx} y={bottom + 18} tone="info">{dims.d}</Label>
        </>
      )}
      {dims.c && <Label x={cx} y={bottom + 34} tone="info">{dims.c}</Label>}
      {dims.h && (
        <>
          <Measure d={`M${cx + rx + 14} ${top}L${cx + rx + 14} ${bottom}`} />
          <Label x={cx + rx + 20} y={(top + bottom) / 2} anchor="start">{dims.h}</Label>
        </>
      )}
    </g>
  );
}

/* =========================================================================
   Pirâmide e cone
   ========================================================================= */

function Pyramid({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const A = [58, 202];
  const B = [206, 202];
  const C = [248, 162];
  const D = [100, 162];
  const V = [152, 54];
  const center = [153, 182];
  return (
    <g>
      <Face d={`M${A}L${B}L${C}L${D}Z`} opacity={0.22} />
      <Face d={`M${V}L${A}L${B}Z`} opacity={0.34} />
      <Face d={`M${V}L${B}L${C}Z`} opacity={0.5} />
      <Hidden d={`M${D}L${A}M${D}L${C}M${V}L${D}`} />
      <Edge d={`M${A}L${B}L${C}`} />
      <Edge d={`M${V}L${A}M${V}L${B}M${V}L${C}`} />
      {dims.h && (
        <>
          <Measure d={`M${V}L${center}`} />
          <Label x={center[0] + 10} y={(V[1] + center[1]) / 2} anchor="start" tone="info">{dims.h}</Label>
          <path d={`M${center[0] - 10} ${center[1]}h10v-10`} fill="none" stroke={HINT} strokeWidth={1.2} />
        </>
      )}
      {dims.ap && (
        <>
          <Measure d={`M${V}L132 202`} />
          <Label x={92} y={128} anchor="end" tone="info">{dims.ap}</Label>
        </>
      )}
      {dims.a && <Label x={(A[0] + B[0]) / 2} y={224}>{dims.a}</Label>}
    </g>
  );
}

function Cone({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const cx = 160;
  const base = 186;
  const rx = 76;
  const ry = 24;
  const V = [160, 56];
  return (
    <g>
      <path d={`M${V}L${cx - rx} ${base}A${rx} ${ry} 0 0 0 ${cx + rx} ${base}Z`} fill={SOFT} opacity={0.28} stroke="none" />
      <Hidden d={`M${cx - rx} ${base}A${rx} ${ry} 0 0 1 ${cx + rx} ${base}`} />
      <Edge d={`M${cx - rx} ${base}A${rx} ${ry} 0 0 0 ${cx + rx} ${base}`} />
      <Edge d={`M${V}L${cx - rx} ${base}M${V}L${cx + rx} ${base}`} />
      {dims.h && (
        <>
          <Measure d={`M${V}L${cx} ${base}`} />
          <path d={`M${cx - 11} ${base}h11v-11`} fill="none" stroke={HINT} strokeWidth={1.2} />
          <Label x={cx + 8} y={(base + V[1]) / 2} anchor="start" tone="info">{dims.h}</Label>
        </>
      )}
      {dims.r && (
        <>
          <Measure d={`M${cx} ${base}L${cx + rx} ${base}`} />
          <circle cx={cx} cy={base} r={3} fill={HINT} />
          <Label x={cx + rx / 2} y={base - 8} tone="info">{dims.r}</Label>
        </>
      )}
      {dims.g && (
        <>
          <Measure d={`M${V}L${cx + rx} ${base}`} />
          <Label x={cx + rx / 2 + 34} y={(base + V[1]) / 2 - 6} anchor="start">{dims.g}</Label>
        </>
      )}
    </g>
  );
}

function FrustumCone({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const cx = 160;
  const bottom = 192;
  const top = 92;
  const R = 84;
  const r = 46;
  const rry = 15;
  const bry = 26;
  return (
    <g>
      <path
        d={`M${cx - R} ${bottom}L${cx - r} ${top}A${r} ${rry} 0 0 1 ${cx + r} ${top}L${cx + R} ${bottom}A${R} ${bry} 0 0 1 ${cx - R} ${bottom}Z`}
        fill={SOFT}
        opacity={0.3}
        stroke="none"
      />
      <Hidden d={`M${cx - r} ${top}A${r} ${rry} 0 0 0 ${cx + r} ${top}`} />
      <Hidden d={`M${cx - R} ${bottom}A${R} ${bry} 0 0 1 ${cx + R} ${bottom}`} />
      <Edge d={`M${cx - r} ${top}A${r} ${rry} 0 1 0 ${cx + r} ${top}A${r} ${rry} 0 1 0 ${cx - r} ${top}`} />
      <Edge d={`M${cx - R} ${bottom}A${R} ${bry} 0 0 0 ${cx + R} ${bottom}`} />
      <Edge d={`M${cx - R} ${bottom}L${cx - r} ${top}M${cx + R} ${bottom}L${cx + r} ${top}`} />
      {dims.R && (
        <>
          <Measure d={`M${cx} ${bottom}L${cx + R} ${bottom}`} />
          <circle cx={cx} cy={bottom} r={3} fill={HINT} />
          <Label x={cx + R / 2} y={bottom - 8} tone="info">{dims.R}</Label>
        </>
      )}
      {dims.r && <Label x={cx + r + 8} y={top - 10} anchor="start" tone="info">{dims.r}</Label>}
      {dims.h && (
        <>
          <Measure d={`M${cx + R + 16} ${top}L${cx + R + 16} ${bottom}`} />
          <Label x={cx + R + 22} y={(top + bottom) / 2} anchor="start" tone="info">{dims.h}</Label>
        </>
      )}
      {dims.g && <Label x={cx - R + 6} y={(top + bottom) / 2} anchor="end">{dims.g}</Label>}
    </g>
  );
}

function FrustumPyramid({ dims }: { dims: Partial<Record<DimKey, string>> }) {
  const A = [56, 204];
  const B = [204, 204];
  const C = [246, 164];
  const D = [98, 164];
  const A2 = [94, 106];
  const B2 = [188, 106];
  const C2 = [214, 84];
  const D2 = [120, 84];
  return (
    <g>
      <Face d={`M${A}L${B}L${C}L${D}Z`} opacity={0.2} />
      <Face d={`M${A2}L${B2}L${C2}L${D2}Z`} opacity={0.5} />
      <Face d={`M${A}L${B}L${B2}L${A2}Z`} opacity={0.3} />
      <Face d={`M${B}L${C}L${C2}L${B2}Z`} opacity={0.42} />
      <Hidden d={`M${D}L${A}M${D}L${C}M${D}L${D2}M${D2}L${C2}M${D2}L${A2}`} />
      <Edge d={`M${A}L${B}L${C}`} />
      <Edge d={`M${A2}L${B2}L${C2}M${D2}L${A2}`} />
      <Edge d={`M${A}L${A2}M${B}L${B2}M${C}L${C2}`} />
      {dims.A && <Label x={(A[0] + B[0]) / 2} y={226}>{dims.A}</Label>}
      {dims.a && <Label x={(A2[0] + B2[0]) / 2} y={98}>{dims.a}</Label>}
      {dims.h && (
        <>
          <Measure d={`M250 106L250 190`} />
          <Label x={258} y={150} anchor="start" tone="info">{dims.h}</Label>
        </>
      )}
    </g>
  );
}

/* =========================================================================
   Componente principal
   ========================================================================= */

const SHAPES = {
  'prisma-retangular': RectPrism,
  'prisma-triangular': TriangularPrism,
  'prisma-hexagonal': HexPrism,
  cilindro: Cylinder,
  piramide: Pyramid,
  cone: Cone,
  'tronco-cone': FrustumCone,
  'tronco-piramide': FrustumPyramid,
};

const SOLID_NAME: Record<string, string> = {
  'prisma-retangular': 'prisma retangular',
  'prisma-triangular': 'prisma triangular',
  'prisma-hexagonal': 'prisma hexagonal',
  cilindro: 'cilindro',
  piramide: 'pirâmide',
  cone: 'cone',
  'tronco-cone': 'tronco de cone',
  'tronco-piramide': 'tronco de pirâmide',
};

export function SolidArt({ figure }: { figure: SolidFigure }) {
  const Shape = SHAPES[figure.solid] ?? Cylinder;
  const aria = [
    `Desenho de um ${SOLID_NAME[figure.solid] ?? 'sólido'}`,
    Object.values(figure.dims).filter(Boolean).join(', '),
    figure.note ?? '',
  ]
    .filter(Boolean)
    .join('. ');
  return (
    <figure className="my-1 flex flex-col items-center">
      <svg viewBox="0 0 320 244" role="img" aria-label={aria} className="h-auto w-full max-w-[330px]">
        <title>{aria}</title>
        <Shape dims={figure.dims} />
      </svg>
      {figure.note ? (
        <figcaption className="mt-1 max-w-[340px] text-center text-sm text-muted">
          <MathText>{figure.note}</MathText>
        </figcaption>
      ) : null}
    </figure>
  );
}
