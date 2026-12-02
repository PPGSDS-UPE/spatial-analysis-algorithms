import type {
  AgeGroupCode,
  ChartVariable,
  EducationCode,
  PrevalenceMetric,
  RaceCode,
  SexCode,
  YearBasis,
} from '@/types/cases';

/**
 * Opções dos filtros de casos com os valores que a FastAPI espera. Os códigos numéricos de
 * cada sistema (SINAN e e-SUS usam tabelas diferentes) são traduzidos no backend.
 */
export const RACE_OPTIONS: Array<{ value: RaceCode; label: string }> = [
  { value: 'branca', label: 'Branca' },
  { value: 'preta', label: 'Preta' },
  { value: 'amarela', label: 'Amarela' },
  { value: 'parda', label: 'Parda' },
  { value: 'indigena', label: 'Indígena' },
  { value: 'ignorado', label: 'Ignorado' },
];

export const SEX_OPTIONS: Array<{ value: SexCode; label: string }> = [
  { value: 'masculino', label: 'Masculino' },
  { value: 'feminino', label: 'Feminino' },
  { value: 'ignorado', label: 'Ignorado' },
];

export const AGE_GROUP_OPTIONS: Array<{ value: AgeGroupCode; label: string }> = [
  { value: '0_14', label: '<15 anos' },
  { value: '15_29', label: '15 a 29 anos' },
  { value: '30_39', label: '30 a 39 anos' },
  { value: '40_49', label: '40 a 49 anos' },
  { value: '50_59', label: '50 a 59 anos' },
  { value: '60_69', label: '60 a 69 anos' },
  { value: '70_79', label: '70 a 79 anos' },
  { value: '80_mais', label: '80 anos ou mais' },
];

export const EDUCATION_OPTIONS: Array<{ value: EducationCode; label: string }> = [
  { value: 'nenhuma', label: 'Nenhuma' },
  { value: 'fundamental_incompleto', label: 'Fundamental incompleto' },
  { value: 'fundamental_completo', label: 'Fundamental completo' },
  { value: 'medio_incompleto', label: 'Médio incompleto' },
  { value: 'medio_completo', label: 'Médio completo' },
  { value: 'superior', label: 'Superior' },
  { value: 'ignorado', label: 'Ignorado' },
  { value: 'nao_se_aplica', label: 'Não se aplica' },
];

export const YEAR_BASIS_OPTIONS: Array<{ value: YearBasis; label: string }> = [
  { value: 'notificacao', label: 'Notificação' },
  { value: 'diagnostico', label: 'Diagnóstico' },
];

export const PREVALENCE_METRICS: Array<{ value: PrevalenceMetric; label: string }> = [
  { value: 'total_cases', label: 'Total de casos' },
  { value: 'prevalence_per_100000', label: 'Taxa por 100 mil hab.' },
];

/** Título e rótulos de cada variável comparada no gráfico de grupos. */
export const CHART_VARIABLES: Record<
  ChartVariable,
  { title: string; labels: Map<string, string> }
> = {
  race: { title: 'Cor/raça', labels: new Map(RACE_OPTIONS.map((o) => [o.value, o.label])) },
  sex: { title: 'Sexo', labels: new Map(SEX_OPTIONS.map((o) => [o.value, o.label])) },
  age_group: {
    title: 'Faixa etária',
    labels: new Map(AGE_GROUP_OPTIONS.map((o) => [o.value, o.label])),
  },
  education: {
    title: 'Escolaridade',
    labels: new Map(EDUCATION_OPTIONS.map((o) => [o.value, o.label])),
  },
};
