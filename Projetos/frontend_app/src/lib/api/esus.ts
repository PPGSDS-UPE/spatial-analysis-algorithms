import { getCaseData } from './cases';
import { getJson } from './request';
import type { EsusDataParams } from '@/types/esus';
import type { SystemVariables } from '@/types/pysus';

export function getEsusVariables() {
  return getJson<SystemVariables>('/api/pysus/esus/variables');
}

export const ESUS_FILES_UNAVAILABLE =
  'Os arquivos do e-SUS Notifica para este agravo e ano não puderam ser lidos agora. Eles podem não existir no FTP do DATASUS ou ainda estar sendo baixados pelo servidor. Tente novamente em instantes.';

/** Casos por município de residência; respostas sem arquivo lido nunca viram "0 casos". */
export function getEsusData(params: EsusDataParams) {
  return getCaseData('/api/pysus/esus/fetch-data', params, ESUS_FILES_UNAVAILABLE);
}
