import type { SinascSummaryResponse } from '@/types/sinasc';

export type SinascRow = Record<string, string | number>;

/** Converte `summary: { [municipio]: { total, by_sex, by_mother_age_group } }` em linhas de tabela. */
export function flattenSinascSummary(summary: SinascSummaryResponse['summary']): SinascRow[] {
  if (!summary) return [];

  return Object.entries(summary).map(([municipalityCode, stats]) => {
    const row: SinascRow = {
      'Município (código)': municipalityCode.trim(),
      'Total de nascimentos': stats.total ?? 0,
    };

    if (stats.by_sex) {
      row['Sexo masculino'] = stats.by_sex['1'] ?? 0;
      row['Sexo feminino'] = stats.by_sex['2'] ?? 0;
    }

    Object.entries(stats.by_mother_age_group ?? {}).forEach(([ageGroup, count]) => {
      row[`Mãe ${ageGroup}`] = count;
    });

    return row;
  });
}
