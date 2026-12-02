import type { SidraMetadata } from '@/types/sidra';

export type SidraOption = { value: string; label: string };

const BASE_PERIODS: SidraOption[] = [
  { value: 'last', label: 'Mais recente' },
  { value: 'all', label: 'Todos os períodos' },
];

/** Níveis mais comuns, usados quando os metadados da tabela não puderem ser carregados. */
export const DEFAULT_LEVELS: SidraOption[] = [
  { value: '1', label: 'Brasil' },
  { value: '2', label: 'Grande Região' },
  { value: '3', label: 'Unidade da Federação' },
  { value: '6', label: 'Município' },
];

function uniqueDesc(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort((a, b) =>
    b.localeCompare(a, 'pt-BR', { numeric: true })
  );
}

/** Mesma regra do Streamlit: "last"/"all" + períodos da lista, ou anos extraídos do texto. */
export function buildPeriodOptions(availability?: string[] | string): SidraOption[] {
  let periods: string[] = [];

  if (Array.isArray(availability)) {
    periods = uniqueDesc(availability);
  } else if (typeof availability === 'string') {
    periods = uniqueDesc(availability.match(/\b\d{4}\b/g) ?? []);
  }

  return [...BASE_PERIODS, ...periods.map((period) => ({ value: period, label: period }))];
}

/** "N3" → "3", como espera o parâmetro `territorial_level`. */
export function buildLevelOptions(metadata?: SidraMetadata): SidraOption[] {
  const levels = metadata?.niveis_territoriais ?? [];
  if (levels.length === 0) return DEFAULT_LEVELS;
  return levels.map((level) => ({ value: level.id.replace(/^N/i, ''), label: level.nome }));
}

export function buildVariableOptions(metadata?: SidraMetadata): SidraOption[] {
  return (metadata?.variaveis ?? []).map((variable) => ({
    value: String(variable.id),
    label: variable.nome,
  }));
}
