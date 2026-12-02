import { getJson } from './request';
import type { SystemVariables } from '@/types/pysus';
import type { SinascDataParams, SinascSummaryResponse } from '@/types/sinasc';

export function getSinascVariables() {
  return getJson<SystemVariables>('/api/pysus/sinasc/variables');
}

export function getSinascSummary(params: SinascDataParams) {
  return getJson<SinascSummaryResponse>('/api/pysus/sinasc/get-summary', params);
}
