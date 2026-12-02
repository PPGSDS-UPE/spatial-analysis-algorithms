import { getJson } from './request';
import type { PrevalenceChartResponse, PrevalenceParams } from '@/types/cases';

const segment = encodeURIComponent;

/** Casos e taxa da área consultada, por valor marcado nos filtros de cor/raça, sexo, idade e escolaridade. */
export function getPrevalenceChart({ state, year, ...params }: PrevalenceParams) {
  return getJson<PrevalenceChartResponse>(
    `/api/charts/${segment(state)}/${year}/prevalence`,
    params
  );
}
