import type { DataRecord } from './pysus';

export type SimDataParams = {
  group_code: string;
  years: number[];
  states?: string[];
};

export type SimDataResponse = {
  metadata?: {
    total_records_found?: number;
  };
  summary_by_municipality?: DataRecord[];
  summary?: DataRecord[];
  columns?: string[];
};
