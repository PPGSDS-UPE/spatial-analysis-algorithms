import { getBlob } from './request';
import type {
  BirthRateMapParams,
  IncidenceMapParams,
  MortalityMapParams,
  RegionalLayersMapParams,
} from '@/types/maps';

const segment = encodeURIComponent;

export function getIncidenceMap({ state, ...params }: IncidenceMapParams) {
  return getBlob(`/api/maps/${segment(state)}/incidence`, params);
}

export function getBirthRateMap({ state, year, group_code = 'DN', ...params }: BirthRateMapParams) {
  return getBlob(`/api/maps/${segment(state)}/${year}/birth-rate`, { group_code, ...params });
}

export function getMortalityMap({
  state,
  year,
  group_code = 'CID10',
  ...params
}: MortalityMapParams) {
  return getBlob(`/api/maps/${segment(state)}/${year}/mortality`, { group_code, ...params });
}

export function getRegionalLayersMap({ state, year, ...params }: RegionalLayersMapParams) {
  return getBlob(`/api/maps/${segment(state)}/${year}/regional-layers`, params);
}
