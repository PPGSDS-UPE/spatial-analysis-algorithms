import { getJson } from './request';
import type { CaseDataParams, CaseDataResponse } from '@/types/cases';
import type { DataRecord } from '@/types/pysus';

export type CaseSummary = {
  rows: DataRecord[];
  /**
   * Falso quando a API não leu nenhum arquivo do DATASUS (`metadata.columns` vazio).
   * Acontece quando não há arquivo para o agravo/ano ou quando o download ainda está
   * em andamento no servidor; nesse caso "0 casos" não é um resultado confiável.
   */
  filesRead: boolean;
};

/** A API devolve `municipality_code`; a interface trabalha com `geo_code` (município ou UF). */
export function normalizeCaseRow({ municipality_code, ...rest }: DataRecord): DataRecord {
  if (municipality_code === undefined || 'geo_code' in rest) return rest;
  return { geo_code: String(municipality_code), ...rest };
}

export async function getCaseSummary(
  endpoint: string,
  params: CaseDataParams
): Promise<CaseSummary> {
  const response = await getJson<CaseDataResponse | DataRecord[]>(endpoint, params);
  if (Array.isArray(response)) return { rows: response.map(normalizeCaseRow), filesRead: true };
  return {
    rows: (response?.summary_by_municipality ?? []).map(normalizeCaseRow),
    filesRead: (response?.metadata?.columns?.length ?? 0) > 0,
  };
}

const RETRIES = 2;
const RETRY_DELAY_MS = 3000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Casos por município. Uma resposta sem nenhum arquivo lido é repetida e, se persistir,
 * vira erro explicativo: não pode aparecer para o usuário como "nenhum caso".
 */
export async function getCaseData(
  endpoint: string,
  params: CaseDataParams,
  unavailableMessage: string
): Promise<DataRecord[]> {
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    const summary = await getCaseSummary(endpoint, params);
    if (summary.filesRead) return summary.rows;
    if (attempt < RETRIES) await wait(RETRY_DELAY_MS);
  }
  throw new Error(unavailableMessage);
}
