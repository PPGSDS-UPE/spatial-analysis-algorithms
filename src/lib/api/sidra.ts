import { getJson } from './request';
import type {
  SidraMetadata,
  SidraQueryParams,
  SidraQueryResult,
  SidraResearch,
  SidraTable,
} from '@/types/sidra';

export function flattenSidraTables(researches: SidraResearch[]): SidraTable[] {
  return researches
    .flatMap((research) => research.agregados ?? [])
    .map((table) => ({ id: String(table.id), name: table.nome }))
    .sort((a, b) => Number(a.id) - Number(b.id));
}

export async function getSidraTables() {
  const researches = await getJson<SidraResearch[]>('/api/sidra/tables');
  return flattenSidraTables(researches);
}

export function getSidraMetadata(tableId: string) {
  return getJson<SidraMetadata>(`/api/sidra/tables/${encodeURIComponent(tableId)}`);
}

export function querySidraTable(params: SidraQueryParams) {
  return getJson<SidraQueryResult>('/api/sidra/tables/fetch-specific', params);
}
