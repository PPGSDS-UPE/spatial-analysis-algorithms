export type SinascDataParams = {
  group_code: string;
  years: number[];
  states?: string[];
};

export type SinascMunicipalityStats = {
  total?: number;
  by_sex?: Record<string, number>;
  by_mother_age_group?: Record<string, number>;
};

export type SinascSummaryResponse = {
  summary?: Record<string, SinascMunicipalityStats>;
  columns?: string[];
};
