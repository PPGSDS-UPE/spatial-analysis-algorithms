import type { DataRecord } from '@/types/pysus';
import type { SinanDataParams, SinanFilters } from '@/types/sinan';
import { datesForMonths } from './build-filters';

export type MonthlyRequest =
  | { kind: 'query'; year: number; month: number; params: SinanDataParams }
  /** O filtro de datas do usuário exclui o mês inteiro: vale 0 sem consultar. */
  | { kind: 'zero'; year: number; month: number }
  /** Mês ainda não aconteceu: fica fora do gráfico. */
  | { kind: 'future'; year: number; month: number };

/**
 * Restringe os filtros do usuário às datas de início de sintomas de um mês.
 * Se o usuário já filtrou datas de sintomas, usa a interseção.
 */
export function monthlyFilters(
  base: SinanFilters | undefined,
  year: number,
  month: number
): SinanFilters | null {
  const monthDates = datesForMonths([month], [year]);
  const selected = base?.symptoms_onset_date;
  const dates = selected ? monthDates.filter((date) => selected.includes(date)) : monthDates;
  if (dates.length === 0) return null;
  return { ...base, symptoms_onset_date: dates };
}

/**
 * A API não agrupa por mês, então a evolução é montada com uma consulta por mês,
 * reaproveitando o filtro por data de início dos sintomas que o SINAN já aceita.
 */
export function buildMonthlyRequests(
  params: SinanDataParams,
  today = new Date()
): MonthlyRequest[] {
  const years = [...new Set(params.years)].sort((a, b) => a - b);
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  return years.flatMap((year) =>
    Array.from({ length: 12 }, (_, index): MonthlyRequest => {
      const month = index + 1;
      if (year > currentYear || (year === currentYear && month > currentMonth)) {
        return { kind: 'future', year, month };
      }
      const filters = monthlyFilters(params.filters, year, month);
      if (!filters) return { kind: 'zero', year, month };
      return { kind: 'query', year, month, params: { ...params, years: [year], filters } };
    })
  );
}

export function sumCases(rows: DataRecord[]): number {
  return rows.reduce((total, row) => {
    const value = Number(row.total_cases);
    return Number.isFinite(value) ? total + value : total;
  }, 0);
}
