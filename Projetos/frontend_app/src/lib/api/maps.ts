import { getBlob, getJson } from './request';
import type {
  PrevalenceGeojsonResponse,
  PrevalenceMapParams,
  PrevalenceParams,
} from '@/types/cases';
import type { BirthRateMapParams, MortalityMapParams, RegionalLayersMapParams } from '@/types/maps';

const segment = encodeURIComponent;

/** Mapa de prevalência (casos ou taxa por 100 mil hab.) em PNG, SINAN ou e-SUS. */
export function getPrevalenceMap({ state, year, ...params }: PrevalenceMapParams) {
  return getBlob(`/api/maps/${segment(state)}/${year}/prevalence`, params);
}

/** Mesmos dados do mapa de prevalência em GeoJSON, para o mapa interativo. */
export function getPrevalenceGeojson({ state, year, ...params }: PrevalenceParams) {
  return getJson<PrevalenceGeojsonResponse>(
    `/api/maps/${segment(state)}/${year}/prevalence-geojson`,
    params
  );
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
