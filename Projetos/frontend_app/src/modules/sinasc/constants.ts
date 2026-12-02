import { yearRange } from '@/lib/constants/geo';

export const SINASC_YEARS = yearRange(2000, 2024);
export const SINASC_DEFAULT_YEAR = 2022;

export const BIRTH_METRICS = [
  { value: 'birth_rate_per_1000', label: 'Taxa de natalidade (por 1.000 hab.)' },
  { value: 'total_births', label: 'Total de nascimentos' },
  { value: 'births_mother_under20', label: 'Nascimentos de mães com menos de 20 anos' },
  { value: 'births_mother_20to29', label: 'Nascimentos de mães de 20 a 29 anos' },
  { value: 'births_mother_30to39', label: 'Nascimentos de mães de 30 a 39 anos' },
  { value: 'births_mother_40plus', label: 'Nascimentos de mães com 40 anos ou mais' },
];
