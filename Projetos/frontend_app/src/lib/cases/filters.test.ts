import { describe, expect, it } from 'vitest';
import {
  buildCaseFilterParams,
  countCaseFilters,
  countDemographicFilters,
  describeCaseFilters,
  EMPTY_CASE_FILTERS,
} from './filters';

describe('buildCaseFilterParams', () => {
  it('omite filtros vazios', () => {
    expect(buildCaseFilterParams(EMPTY_CASE_FILTERS)).toEqual({});
  });

  it('usa as chaves da API e mantém a ordem das opções', () => {
    expect(
      buildCaseFilterParams({
        ...EMPTY_CASE_FILTERS,
        municipalities: ['260690'],
        ageGroups: ['60_69', '0_14', '30_39'],
        education: ['superior', 'nenhuma'],
      })
    ).toEqual({
      municipalities: ['260690'],
      age_groups: ['0_14', '30_39', '60_69'],
      education_levels: ['nenhuma', 'superior'],
    });
  });
});

describe('contagem de filtros', () => {
  const params = { municipalities: ['260690', '261160'], races: ['parda' as const], sexes: [] };

  it('conta município como um filtro e ignora listas vazias', () => {
    expect(countCaseFilters(params)).toBe(2);
  });

  it('separa os filtros de pessoas do filtro de município', () => {
    expect(countDemographicFilters(params)).toBe(1);
    expect(countDemographicFilters({ municipalities: ['260690'] })).toBe(0);
  });
});

describe('describeCaseFilters', () => {
  it('monta o resumo com nomes de município, rótulos e base do ano', () => {
    const names: Record<string, string> = { '260690': 'Iguaracy' };
    expect(
      describeCaseFilters(
        {
          municipalities: ['260690'],
          sexes: ['feminino'],
          education_levels: ['medio_completo'],
          year_basis: 'diagnostico',
        },
        (code) => names[code] ?? code
      )
    ).toBe('Iguaracy | Feminino | Escolaridade: Médio completo | por ano de diagnóstico');
  });

  it('não menciona a base padrão (notificação)', () => {
    expect(describeCaseFilters({ year_basis: 'notificacao' })).toBe('');
  });
});
