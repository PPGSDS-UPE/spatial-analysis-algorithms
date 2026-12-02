import { getJson } from './request';
import type { Municipality } from '@/types/ibge';

export function getMunicipalities(uf: string) {
  return getJson<Municipality[]>(`/api/ibge/municipios/${encodeURIComponent(uf)}`);
}
