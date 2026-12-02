import type { LegendPosition } from '@/types/maps';

export type Option<T extends string | number = string> = {
  value: T;
  label: string;
  description?: string;
};

export type ColorPalette = Option;

/** Paletas do Matplotlib aceitas pela API. A prévia (gradiente) fica em globals.css. */
export const COLOR_PALETTES: ColorPalette[] = [
  {
    value: 'Blues',
    label: 'Azuis',
  },
  {
    value: 'Reds',
    label: 'Vermelhos',
  },
  {
    value: 'Greens',
    label: 'Verdes',
  },
  {
    value: 'Oranges',
    label: 'Laranjas',
  },
  {
    value: 'Purples',
    label: 'Roxos',
  },
  {
    value: 'YlOrRd',
    label: 'Amarelo → Vermelho',
  },
  {
    value: 'viridis',
    label: 'Viridis',
  },
  {
    value: 'plasma',
    label: 'Plasma',
  },
  {
    value: 'coolwarm',
    label: 'Frio → Quente',
  },
];

export const CLASSIFICATION_SCHEMES: Option[] = [
  {
    value: 'NaturalBreaks',
    label: 'Quebras naturais',
    description: 'Agrupa valores parecidos (recomendado).',
  },
  { value: 'FisherJenks', label: 'Fisher-Jenks', description: 'Quebras ótimas; mais lento.' },
  { value: 'JenksCaspall', label: 'Jenks-Caspall' },
  { value: 'JenksCaspallForced', label: 'Jenks-Caspall forçado' },
  { value: 'MaxP', label: 'Max-P', description: 'Regiões contíguas; muito lento.' },
  { value: 'MaximumBreaks', label: 'Quebras máximas' },
  { value: 'BoxPlot', label: 'Box plot', description: 'Destaca valores atípicos.' },
  {
    value: 'HeadTailBreaks',
    label: 'Head/tail',
    description: 'Bom para distribuições assimétricas.',
  },
  { value: 'StdMean', label: 'Desvio padrão' },
  { value: 'EqualInterval', label: 'Intervalos iguais' },
  { value: 'Quantiles', label: 'Quantis', description: 'Mesma quantidade de áreas por classe.' },
  { value: 'Percentiles', label: 'Percentis' },
];

/** MaxP não termina em tempo útil com os ~5.570 municípios do Brasil. */
export function getClassificationSchemes(brLevel?: string): Option[] {
  if (brLevel === 'municipality') {
    return CLASSIFICATION_SCHEMES.filter((scheme) => scheme.value !== 'MaxP');
  }
  return CLASSIFICATION_SCHEMES;
}

export const PROJECTIONS: Option<number>[] = [
  { value: 4674, label: 'SIRGAS 2000 (padrão IBGE)' },
  { value: 4326, label: 'WGS 84 (global)' },
];

export const LEGEND_POSITIONS: Option<LegendPosition>[] = [
  { value: 'right-top', label: 'Superior direita' },
  { value: 'left-top', label: 'Superior esquerda' },
  { value: 'right-bottom', label: 'Inferior direita' },
  { value: 'left-bottom', label: 'Inferior esquerda' },
];

export const DEFAULT_MAP_STYLE = {
  cmap_name: 'Blues',
  classification_scheme: 'NaturalBreaks',
  epsg_code: 4674,
  legend_position: 'right-top' as LegendPosition,
  legend_label: '',
};
