import type { SinanFilters } from './sinan';

export type LegendPosition = 'right-top' | 'left-top' | 'right-bottom' | 'left-bottom';
export type BrazilLevel = 'state' | 'municipality';

export type MapStyleOptions = {
  epsg_code?: number;
  classification_scheme?: string;
  cmap_name?: string;
  legend_position?: LegendPosition;
  legend_label?: string;
};

export type IncidenceMapParams = MapStyleOptions & {
  state: string;
  years: number[];
  disease_code: string;
  map_type: 'incidence' | 'total_cases';
  denominator: number;
  filters?: SinanFilters;
  br_level?: BrazilLevel;
};

export type BirthRateMapParams = MapStyleOptions & {
  state: string;
  year: number;
  metric: string;
  group_code?: string;
};

export type MortalityMapParams = {
  state: string;
  year: number;
  metric: 'mortality_rate' | 'total_deaths';
  denominator: number;
  group_code?: string;
};

export type RegionalLayersMapParams = {
  state: string;
  year: number;
  show_municipalities: boolean;
  show_immediate: boolean;
  show_intermediate: boolean;
  use_zoom: boolean;
};
