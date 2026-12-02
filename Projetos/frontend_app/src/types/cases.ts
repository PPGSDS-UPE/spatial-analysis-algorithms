import type { DataRecord } from './pysus';

/** Fontes de casos com filtros por paciente e município na API (SINAN e e-SUS Notifica). */
export type CaseSource = 'sinan' | 'esus';

export type RaceCode = 'branca' | 'preta' | 'amarela' | 'parda' | 'indigena' | 'ignorado';
export type SexCode = 'masculino' | 'feminino' | 'ignorado';
export type AgeGroupCode =
  '0_14' | '15_29' | '30_39' | '40_49' | '50_59' | '60_69' | '70_79' | '80_mais';
export type EducationCode =
  | 'nenhuma'
  | 'fundamental_incompleto'
  | 'fundamental_completo'
  | 'medio_incompleto'
  | 'medio_completo'
  | 'superior'
  | 'ignorado'
  | 'nao_se_aplica';

/** 'diagnostico' conta pelo ano de diagnóstico (ANO_DIAG); só o e-SUS tem esse campo. */
export type YearBasis = 'notificacao' | 'diagnostico';

/**
 * Filtros de casos aceitos pela FastAPI como parâmetros de query (listas em chaves repetidas).
 * Valem para as consultas de dados, gráficos e mapas do SINAN e do e-SUS.
 */
export type CaseFilterParams = Partial<{
  municipalities: string[];
  races: RaceCode[];
  sexes: SexCode[];
  age_groups: AgeGroupCode[];
  education_levels: EducationCode[];
  year_basis: YearBasis;
}>;

export type CaseDataParams = CaseFilterParams & {
  disease_code: string;
  years: number[];
  states?: string[];
};

export type CaseDataResponse = {
  metadata?: {
    columns?: string[];
    total_records_found?: number;
  };
  summary_by_municipality?: DataRecord[];
};

export type PrevalenceMetric = 'total_cases' | 'prevalence_per_100000';

export type PrevalenceParams = CaseFilterParams & {
  state: string;
  year: number;
  disease_code: string;
  source: CaseSource;
};

export type PrevalenceMapParams = PrevalenceParams & { metric: PrevalenceMetric };

/** Variáveis que o gráfico de grupos compara (chaves de `series` na resposta). */
export type ChartVariable = 'race' | 'sex' | 'age_group' | 'education';

export type PrevalenceChartItem = {
  category: string;
  total_cases: number;
  prevalence_per_100000: number;
};

export type PrevalenceChartResponse = {
  population: number;
  total_cases: number;
  prevalence_per_100000: number;
  series: Partial<Record<ChartVariable, PrevalenceChartItem[]>>;
};

export type MunicipalityFeatureProperties = {
  code_muni: number;
  name_muni: string;
  total_cases: number;
  population: number;
  prevalence_per_100000: number;
};

export type Position = [number, number];

export type MunicipalityGeometry =
  | { type: 'Polygon'; coordinates: Position[][] }
  | { type: 'MultiPolygon'; coordinates: Position[][][] };

export type MunicipalityFeature = {
  type: 'Feature';
  properties: MunicipalityFeatureProperties;
  geometry: MunicipalityGeometry | null;
};

export type PrevalenceGeojsonResponse = {
  metadata: {
    state: string;
    year: number;
    disease_code: string;
    source: CaseSource;
    filters: CaseFilterParams;
    filters_description: string;
    total_cases: number;
    population: number;
    prevalence_per_100000: number;
    /** [min_lon, min_lat, max_lon, max_lat] do território continental (sem ilhas distantes). */
    bounds: [number, number, number, number];
  };
  geojson: {
    type: 'FeatureCollection';
    features: MunicipalityFeature[];
  };
};
