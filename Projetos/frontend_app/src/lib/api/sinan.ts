import { getCaseData, getCaseSummary } from './cases';
import { getJson } from './request';
import type { SystemVariables } from '@/types/pysus';
import type { SinanDataParams } from '@/types/sinan';

export function getSinanVariables() {
  return getJson<SystemVariables>('/api/pysus/sinan/variables');
}

export function getSinanSummary(params: SinanDataParams) {
  return getCaseSummary('/api/pysus/sinan/fetch-data', params);
}

export const SINAN_FILES_UNAVAILABLE =
  'Os arquivos do DATASUS para este agravo e ano não puderam ser lidos agora. Eles podem não existir ou ainda estar sendo baixados pelo servidor. Tente novamente em instantes.';

/** Casos por município; respostas sem arquivo lido são repetidas e nunca viram "0 casos". */
export function getSinanData(params: SinanDataParams) {
  return getCaseData('/api/pysus/sinan/fetch-data', params, SINAN_FILES_UNAVAILABLE);
}
