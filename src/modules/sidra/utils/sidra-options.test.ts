import { describe, expect, it } from 'vitest';
import { buildLevelOptions, buildPeriodOptions, DEFAULT_LEVELS } from './sidra-options';

describe('buildPeriodOptions', () => {
  it('inclui "last" e "all" e ordena a lista do mais recente para o mais antigo', () => {
    expect(buildPeriodOptions(['2019', '2022', '2019']).map((o) => o.value)).toEqual([
      'last',
      'all',
      '2022',
      '2019',
    ]);
  });

  it('extrai anos de um texto livre', () => {
    expect(buildPeriodOptions('2010 a 2022, exceto 2020').map((o) => o.value)).toEqual([
      'last',
      'all',
      '2022',
      '2020',
      '2010',
    ]);
  });

  it('retorna só as opções básicas sem disponibilidade', () => {
    expect(buildPeriodOptions(undefined)).toHaveLength(2);
  });
});

describe('buildLevelOptions', () => {
  it('remove o prefixo N dos níveis territoriais', () => {
    expect(
      buildLevelOptions({
        tabela_id: '1',
        tabela_nome: 'x',
        niveis_territoriais: [{ id: 'N6', nome: 'Município' }],
      })
    ).toEqual([{ value: '6', label: 'Município' }]);
  });

  it('usa os níveis padrão quando não há metadados', () => {
    expect(buildLevelOptions(undefined)).toBe(DEFAULT_LEVELS);
  });
});
