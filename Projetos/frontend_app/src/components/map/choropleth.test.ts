import { describe, expect, it } from 'vitest';
import {
  CLASS_COLORS,
  classBreaks,
  colorFor,
  createProjection,
  geometryPath,
  legendItems,
  ZERO_COLOR,
} from './choropleth';

describe('classBreaks', () => {
  it('ignora zeros e calcula quartis dos valores positivos', () => {
    expect(classBreaks([0, 1, 2, 3, 4, 5, 6, 7, 8])).toEqual([2, 4, 6, 8]);
  });

  it('não repete limites quando há poucos valores distintos', () => {
    expect(classBreaks([0, 5, 5, 5])).toEqual([5]);
    expect(classBreaks([0, 0])).toEqual([]);
  });
});

describe('colorFor', () => {
  const breaks = [2, 4, 6, 8];

  it('reserva a cor clara para zero', () => {
    expect(colorFor(0, breaks)).toBe(ZERO_COLOR);
  });

  it('usa a classe cujo limite superior contém o valor', () => {
    expect(colorFor(1, breaks)).toBe(CLASS_COLORS[0]);
    expect(colorFor(5, breaks)).toBe(CLASS_COLORS[2]);
    expect(colorFor(99, breaks)).toBe(CLASS_COLORS[3]);
  });

  it('com poucas classes, usa as cores mais escuras da escala', () => {
    expect(colorFor(527.89, [527.89])).toBe(CLASS_COLORS[3]);
    expect(colorFor(1, [1, 5])).toBe(CLASS_COLORS[2]);
    expect(legendItems([1, 5], String, true).map((item) => item.color)).toEqual([
      ZERO_COLOR,
      CLASS_COLORS[2],
      CLASS_COLORS[3],
    ]);
  });
});

describe('legendItems', () => {
  it('monta faixas inteiras para contagens', () => {
    expect(legendItems([2, 5], String, true).map((item) => item.label)).toEqual([
      'Sem casos',
      '1 – 2',
      '3 – 5',
    ]);
  });

  it('começa em "> 0" para taxas', () => {
    expect(legendItems([1.5], (v) => v.toFixed(1), false)[1].label).toBe('> 0 – 1.5');
  });
});

describe('projeção', () => {
  it('leva o canto noroeste para a origem e mantém a proporção', () => {
    const { project, height } = createProjection([0, 0, 2, 1], 200);
    expect(project([0, 1])).toEqual([0, 0]);
    expect(height).toBeCloseTo(100, 0);
  });

  it('gera caminhos SVG para polígonos e multipolígonos', () => {
    const { project } = createProjection([0, 0, 1, 1], 10);
    const square = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
    ] as Array<[number, number]>;
    expect(geometryPath({ type: 'Polygon', coordinates: [square] }, project)).toMatch(/^M.*Z$/);
    expect(
      geometryPath({ type: 'MultiPolygon', coordinates: [[square], [square]] }, project).split('Z')
        .length
    ).toBe(3);
    expect(geometryPath(null, project)).toBe('');
  });
});
