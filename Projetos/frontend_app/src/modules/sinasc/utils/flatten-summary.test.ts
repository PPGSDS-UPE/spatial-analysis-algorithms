import { describe, expect, it } from 'vitest';
import { flattenSinascSummary } from './flatten-summary';

describe('flattenSinascSummary', () => {
  it('achata o resumo por município', () => {
    expect(
      flattenSinascSummary({
        ' 261160 ': {
          total: 10,
          by_sex: { '1': 6, '2': 4 },
          by_mother_age_group: { '<20': 3, '20-29': 7 },
        },
      })
    ).toEqual([
      {
        'Município (código)': '261160',
        'Total de nascimentos': 10,
        'Sexo masculino': 6,
        'Sexo feminino': 4,
        'Mãe <20': 3,
        'Mãe 20-29': 7,
      },
    ]);
  });

  it('retorna lista vazia sem resumo', () => {
    expect(flattenSinascSummary(undefined)).toEqual([]);
  });
});
