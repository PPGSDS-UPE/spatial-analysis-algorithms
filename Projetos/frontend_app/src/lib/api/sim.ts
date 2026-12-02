import { getJson } from './request';
import type { SystemVariables } from '@/types/pysus';
import type { SimDataParams, SimDataResponse } from '@/types/sim';

export function getSimVariables() {
  return getJson<SystemVariables>('/api/pysus/sim/variables');
}

export async function getSimData(params: SimDataParams) {
  const response = await getJson<SimDataResponse>('/api/pysus/sim/fetch-data', params);
  return {
    rows: response.summary_by_municipality ?? response.summary ?? [],
    columns: response.columns ?? [],
  };
}
