import {
  AGE_GROUP_OPTIONS,
  EDUCATION_OPTIONS,
  RACE_OPTIONS,
  SEX_OPTIONS,
} from '@/lib/constants/case-filters';
import type {
  AgeGroupCode,
  CaseFilterParams,
  EducationCode,
  RaceCode,
  SexCode,
} from '@/types/cases';

/** Estado do formulário de filtros de casos (vazio = sem filtro). */
export type CaseFiltersState = {
  municipalities: string[];
  races: RaceCode[];
  sexes: SexCode[];
  ageGroups: AgeGroupCode[];
  education: EducationCode[];
};

export const EMPTY_CASE_FILTERS: CaseFiltersState = {
  municipalities: [],
  races: [],
  sexes: [],
  ageGroups: [],
  education: [],
};

/** Mantém a ordem das opções (ex.: faixas etárias crescentes), seja qual for a ordem marcada. */
function inOptionOrder<T extends string>(selected: T[], options: Array<{ value: T }>): T[] {
  return options.map((option) => option.value).filter((value) => selected.includes(value));
}

/** Converte o formulário nos parâmetros de query da API, só com os filtros ativos. */
export function buildCaseFilterParams(state: CaseFiltersState): CaseFilterParams {
  const params: CaseFilterParams = {};
  if (state.municipalities.length) params.municipalities = state.municipalities;
  if (state.races.length) params.races = inOptionOrder(state.races, RACE_OPTIONS);
  if (state.sexes.length) params.sexes = inOptionOrder(state.sexes, SEX_OPTIONS);
  if (state.ageGroups.length) params.age_groups = inOptionOrder(state.ageGroups, AGE_GROUP_OPTIONS);
  if (state.education.length) {
    params.education_levels = inOptionOrder(state.education, EDUCATION_OPTIONS);
  }
  return params;
}

const DEMOGRAPHIC_KEYS = ['races', 'sexes', 'age_groups', 'education_levels'] as const;

/** Número de filtros ativos (município e perfil do paciente; a base do ano não conta). */
export function countCaseFilters(params: CaseFilterParams): number {
  return (params.municipalities?.length ? 1 : 0) + countDemographicFilters(params);
}

/** Filtros de pessoas: restringem os casos, mas o denominador da taxa segue a população total. */
export function countDemographicFilters(params: CaseFilterParams): number {
  return DEMOGRAPHIC_KEYS.filter((key) => params[key]?.length).length;
}

function labelsOf<T extends string>(
  values: T[] | undefined,
  options: Array<{ value: T; label: string }>
) {
  return options.filter((option) => values?.includes(option.value)).map((option) => option.label);
}

/** Resumo legível dos filtros para legendas e para o resumo da consulta. */
export function describeCaseFilters(
  params: CaseFilterParams,
  municipalityName: (code: string) => string = (code) => code
): string {
  const parts = [
    (params.municipalities ?? []).map(municipalityName).join(', '),
    labelsOf(params.races, RACE_OPTIONS).join(', '),
    labelsOf(params.sexes, SEX_OPTIONS).join(', '),
    labelsOf(params.age_groups, AGE_GROUP_OPTIONS).join(', '),
    params.education_levels?.length
      ? `Escolaridade: ${labelsOf(params.education_levels, EDUCATION_OPTIONS).join(', ')}`
      : '',
    params.year_basis === 'diagnostico' ? 'por ano de diagnóstico' : '',
  ];
  return parts.filter(Boolean).join(' | ');
}
