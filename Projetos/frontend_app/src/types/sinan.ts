import type { DataRecord } from './pysus';

export type SinanFilters = Partial<{
  notification_date: string[];
  symptoms_onset_date: string[];
  patient_sex: string[];
  patient_race: number[];
  patient_education: number[];
  patient_age_raw: number[];
  is_pregnant: number[];
  evolution: number[];
  final_classification: number[];
}>;

export type SinanDataParams = {
  disease_code: string;
  years: number[];
  states?: string[];
  filters?: SinanFilters;
};

export type SinanDataResponse = {
  metadata?: {
    columns?: string[];
    total_records_found?: number;
  };
  summary_by_municipality?: DataRecord[];
};
