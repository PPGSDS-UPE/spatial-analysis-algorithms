import { getJson } from './request';
import type { DataRecord, SystemVariables } from '@/types/pysus';
import type { SinanDataParams, SinanDataResponse } from '@/types/sinan';

export function getSinanVariables() {
  return getJson<SystemVariables>('/api/pysus/sinan/variables');
}

export type SinanSummary = {
  rows: DataRecord[];
  /**
   * Falso quando a API não leu nenhum arquivo do DATASUS (`metadata.columns` vazio).
   * Acontece quando não há arquivo para o agravo/ano ou quando o download ainda está
   * em andamento no servidor; nesse caso "0 casos" não é um resultado confiável.
   */
  filesRead: boolean;
};

export async function getSinanSummary(params: SinanDataParams): Promise<SinanSummary> {
  const response = await getJson<SinanDataResponse | DataRecord[]>(
    '/api/pysus/sinan/fetch-data',
    params
  );
  if (Array.isArray(response)) return { rows: response, filesRead: true };
  return {
    rows: response?.summary_by_municipality ?? [],
    filesRead: (response?.metadata?.columns?.length ?? 0) > 0,
  };
}

const RETRIES = 2;
const RETRY_DELAY_MS = 3000;

export const SINAN_FILES_UNAVAILABLE =
  'Os arquivos do DATASUS para este agravo e ano não puderam ser lidos agora. Eles podem não existir ou ainda estar sendo baixados pelo servidor. Tente novamente em instantes.';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Casos por município. Uma resposta sem nenhum arquivo lido é repetida e, se persistir,
 * vira erro explicativo: não pode aparecer para o usuário como "nenhum caso".
 */
export async function getSinanData(params: SinanDataParams): Promise<DataRecord[]> {
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    const summary = await getSinanSummary(params);
    if (summary.filesRead) return summary.rows;
    if (attempt < RETRIES) await wait(RETRY_DELAY_MS);
  }
  throw new Error(SINAN_FILES_UNAVAILABLE);
}
