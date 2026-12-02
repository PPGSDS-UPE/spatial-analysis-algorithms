import { describe, expect, it } from 'vitest';
import { buildMonthlyRequests, monthlyFilters, sumCases } from './monthly-evolution';

describe('monthlyFilters', () => {
  it('filtra pelas datas de início dos sintomas do mês, mantendo os outros filtros', () => {
    const filters = monthlyFilters({ patient_sex: ['F'] }, 2024, 2);
    expect(filters?.patient_sex).toEqual(['F']);
    expect(filters?.symptoms_onset_date).toHaveLength(29);
    expect(filters?.symptoms_onset_date?.[0]).toBe('20240201');
  });

  it('usa a interseção quando o usuário já filtrou datas de sintomas', () => {
    const filters = monthlyFilters({ symptoms_onset_date: ['20240131', '20240201'] }, 2024, 2);
    expect(filters?.symptoms_onset_date).toEqual(['20240201']);
  });

  it('retorna null quando o filtro do usuário exclui o mês inteiro', () => {
    expect(monthlyFilters({ symptoms_onset_date: ['20240115'] }, 2024, 2)).toBeNull();
  });
});

describe('buildMonthlyRequests', () => {
  const params = { disease_code: 'DENG', years: [2024, 2023], states: ['PE'] };

  it('gera 12 meses por ano, em ordem, consultando um ano por vez', () => {
    const requests = buildMonthlyRequests(params, new Date(2026, 0, 1));
    expect(requests).toHaveLength(24);
    expect(requests[0]).toMatchObject({ kind: 'query', year: 2023, month: 1 });
    const first = requests[0];
    expect(first.kind === 'query' && first.params.years).toEqual([2023]);
  });

  it('não consulta meses futuros', () => {
    const requests = buildMonthlyRequests({ ...params, years: [2026] }, new Date(2026, 2, 10));
    expect(requests.filter((request) => request.kind === 'query')).toHaveLength(3);
    expect(requests[3].kind).toBe('future');
  });
});

describe('sumCases', () => {
  it('soma total_cases ignorando valores inválidos', () => {
    expect(sumCases([{ total_cases: 3 }, { total_cases: '2' }, { total_cases: null }])).toBe(5);
  });
});
