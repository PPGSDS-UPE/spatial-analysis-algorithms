import { describe, expect, it } from 'vitest';
import { normalizeCaseRow } from './cases';

describe('normalizeCaseRow', () => {
  it('troca municipality_code (formato da API) por geo_code', () => {
    expect(normalizeCaseRow({ municipality_code: 260690, total_cases: 5 })).toEqual({
      geo_code: '260690',
      total_cases: 5,
    });
  });

  it('mantém linhas que já trazem geo_code', () => {
    expect(normalizeCaseRow({ geo_code: '26', total_cases: 1 })).toEqual({
      geo_code: '26',
      total_cases: 1,
    });
  });
});
