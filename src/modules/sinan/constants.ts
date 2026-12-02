import { yearRange } from '@/lib/constants/geo';

export const SINAN_YEARS = yearRange(2000, 2025);
export const SINAN_DEFAULT_YEARS = [2023];

export const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
].map((label, index) => ({ value: index + 1, label }));

export const SEX_OPTIONS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Feminino' },
  { value: 'I', label: 'Ignorado' },
];

export const RACE_OPTIONS = [
  { value: 1, label: 'Branca' },
  { value: 2, label: 'Preta' },
  { value: 3, label: 'Amarela' },
  { value: 4, label: 'Parda' },
  { value: 5, label: 'Indígena' },
  { value: 9, label: 'Ignorado' },
];

export const EDUCATION_OPTIONS = [
  { value: 0, label: 'Analfabeto' },
  { value: 1, label: '1ª a 4ª série incompleta' },
  { value: 2, label: '4ª série completa' },
  { value: 3, label: '5ª a 8ª série incompleta' },
  { value: 4, label: 'Fundamental completo' },
  { value: 5, label: 'Médio incompleto' },
  { value: 6, label: 'Médio completo' },
  { value: 7, label: 'Superior incompleto' },
  { value: 8, label: 'Superior completo' },
  { value: 9, label: 'Ignorado' },
  { value: 10, label: 'Não se aplica' },
];

export const PREGNANCY_OPTIONS = [
  { value: 1, label: '1º trimestre' },
  { value: 2, label: '2º trimestre' },
  { value: 3, label: '3º trimestre' },
  { value: 4, label: 'Idade gestacional ignorada' },
  { value: 5, label: 'Não' },
  { value: 6, label: 'Não se aplica' },
  { value: 9, label: 'Ignorado' },
];

export const EVOLUTION_OPTIONS = [
  { value: 1, label: 'Cura' },
  { value: 2, label: 'Óbito pelo agravo' },
  { value: 3, label: 'Óbito por outra causa' },
  { value: 4, label: 'Óbito em investigação' },
  { value: 9, label: 'Ignorado' },
];

export const CLASSIFICATION_OPTIONS = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13].map((code) => ({
  value: code,
  label: `Código ${code}`,
}));

export type AgeUnit = 'years' | 'months' | 'days';

/** Código de idade do SINAN = prefixo da unidade + valor (ex.: 4030 = 30 anos). */
export const AGE_UNITS: Record<AgeUnit, { label: string; prefix: number; max: number }> = {
  years: { label: 'Anos', prefix: 4000, max: 120 },
  months: { label: 'Meses', prefix: 3000, max: 11 },
  days: { label: 'Dias', prefix: 2000, max: 30 },
};

export const INCIDENCE_METRICS = [
  { value: 'incidence', label: 'Taxa de incidência' },
  { value: 'total_cases', label: 'Total de casos' },
] as const;

export const BR_LEVELS = [
  { value: 'state', label: 'Por estado' },
  { value: 'municipality', label: 'Por município' },
] as const;
