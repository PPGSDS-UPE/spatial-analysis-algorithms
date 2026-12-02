import { describe, expect, it } from 'vitest';
import {
  ageCodes,
  buildSinanFilters,
  countActiveFilters,
  datesForMonths,
  datesInRange,
  EMPTY_ADVANCED_FILTERS,
} from './build-filters';

describe('datesForMonths', () => {
  it('gera todos os dias do mês para cada ano, respeitando anos bissextos', () => {
    const dates = datesForMonths([2], [2023, 2024]);
    expect(dates).toHaveLength(28 + 29);
    expect(dates[0]).toBe('20230201');
    expect(dates.at(-1)).toBe('20240229');
  });
});

describe('datesInRange', () => {
  it('inclui início e fim', () => {
    expect(datesInRange(new Date(2023, 11, 30), new Date(2024, 0, 2))).toEqual([
      '20231230',
      '20231231',
      '20240101',
      '20240102',
    ]);
  });

  it('usa apenas o dia inicial quando não há fim', () => {
    expect(datesInRange(new Date(2023, 4, 10))).toEqual(['20230510']);
  });
});

describe('ageCodes', () => {
  it('aplica o prefixo da unidade', () => {
    expect(ageCodes('years', [30, 32])).toEqual([4030, 4031, 4032]);
    expect(ageCodes('months', [0, 1])).toEqual([3000, 3001]);
    expect(ageCodes('days', [5, 5])).toEqual([2005]);
  });
});

describe('buildSinanFilters', () => {
  it('não envia filtros quando nada foi escolhido', () => {
    const filters = buildSinanFilters(EMPTY_ADVANCED_FILTERS, [2023]);
    expect(filters).toEqual({});
    expect(countActiveFilters(filters)).toBe(0);
  });

  it('monta as mesmas chaves usadas pela API', () => {
    const filters = buildSinanFilters(
      {
        ...EMPTY_ADVANCED_FILTERS,
        timeMode: 'range',
        dateRange: { from: new Date(2023, 0, 1), to: new Date(2023, 0, 2) },
        dateField: 'symptoms_onset_date',
        sex: ['F'],
        race: [4],
        ageEnabled: true,
        ageRange: [18, 19],
        evolution: [1],
      },
      [2023]
    );

    expect(filters).toEqual({
      symptoms_onset_date: ['20230101', '20230102'],
      patient_sex: ['F'],
      patient_race: [4],
      patient_age_raw: [4018, 4019],
      evolution: [1],
    });
    expect(countActiveFilters(filters)).toBe(5);
  });

  it('meses completos filtram pela data de notificação', () => {
    const filters = buildSinanFilters(
      { ...EMPTY_ADVANCED_FILTERS, timeMode: 'months', months: [1] },
      [2023]
    );
    expect(filters.notification_date).toHaveLength(31);
  });
});
