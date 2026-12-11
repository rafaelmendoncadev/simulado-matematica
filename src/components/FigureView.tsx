import { DataArt, Table } from './DataArt';
import { SolidArt } from './SolidArt';
import type { Figure } from '../types';

/** Renderiza a ilustração dinâmica de uma questão (sólido, gráfico ou tabela). */
export function FigureView({ figure }: { figure: Figure }) {
  if (figure.kind === 'solid') return <SolidArt figure={figure} />;
  if (figure.kind === 'table') return <Table figure={figure} />;
  return <DataArt figure={figure} />;
}
