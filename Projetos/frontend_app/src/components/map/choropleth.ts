import type { MunicipalityGeometry, Position } from '@/types/cases';

/** Escala azul do mapa PNG da API. A primeira cor é reservada para municípios sem casos. */
export const ZERO_COLOR = '#f7fbff';
export const CLASS_COLORS = ['#c6dbef', '#6baed6', '#2171b5', '#08306b'] as const;

/** Limites superiores das classes: quantis dos valores positivos, sem limites repetidos. */
export function classBreaks(values: number[]): number[] {
  const positive = values.filter((value) => value > 0).sort((a, b) => a - b);
  if (!positive.length) return [];
  const breaks: number[] = [];
  for (let i = 1; i <= CLASS_COLORS.length; i += 1) {
    const index = Math.min(
      positive.length - 1,
      Math.ceil((i * positive.length) / CLASS_COLORS.length) - 1
    );
    const value = positive[index];
    if (!breaks.length || value > breaks[breaks.length - 1]) breaks.push(value);
  }
  return breaks;
}

/**
 * Cor da classe `index` quando há `count` classes. Com poucas classes, usa o fim (mais escuro)
 * da escala: um único município com casos não pode ficar quase da cor de "sem casos".
 */
function classColor(index: number, count: number): string {
  return CLASS_COLORS[CLASS_COLORS.length - count + index];
}

export function colorFor(value: number, breaks: number[]): string {
  if (value <= 0 || !breaks.length) return ZERO_COLOR;
  const index = breaks.findIndex((upper) => value <= upper);
  return classColor(index === -1 ? breaks.length - 1 : index, breaks.length);
}

export type LegendItem = { color: string; label: string };

export function legendItems(
  breaks: number[],
  format: (value: number) => string,
  integer: boolean
): LegendItem[] {
  const items: LegendItem[] = [{ color: ZERO_COLOR, label: 'Sem casos' }];
  let lower = 0;
  breaks.forEach((upper, index) => {
    const from = integer ? format(Math.floor(lower) + 1) : lower === 0 ? '> 0' : format(lower);
    items.push({ color: classColor(index, breaks.length), label: `${from} – ${format(upper)}` });
    lower = upper;
  });
  return items;
}

export type Bounds = [number, number, number, number];

/**
 * Projeção equiretangular com correção da latitude média: suficiente para um estado
 * e sem dependências de bibliotecas de mapa.
 */
export function createProjection(bounds: Bounds, width: number) {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const spanX = Math.max((maxLon - minLon) * kx, 1e-6);
  const spanY = Math.max(maxLat - minLat, 1e-6);
  const scale = width / spanX;
  const height = spanY * scale;
  const project = ([lon, lat]: Position): Position => [
    (lon - minLon) * kx * scale,
    (maxLat - lat) * scale,
  ];
  return { project, width, height };
}

function ringPath(ring: Position[], project: (p: Position) => Position): string {
  return (
    ring
      .map((point, index) => {
        const [x, y] = project(point);
        return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join('') + 'Z'
  );
}

export function geometryPath(
  geometry: MunicipalityGeometry | null,
  project: (p: Position) => Position
): string {
  if (!geometry) return '';
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons.map((rings) => rings.map((ring) => ringPath(ring, project)).join('')).join('');
}
