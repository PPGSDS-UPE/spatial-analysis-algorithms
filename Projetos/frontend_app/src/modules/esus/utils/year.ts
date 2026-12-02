import type { YearBasis } from '@/types/cases';
import { ESUS_DEFAULT_YEAR, esusYears } from '../constants';

/** Mantém o ano escolhido se ele existir na nova base; senão volta ao ano padrão. */
export function yearForBasis(year: number, basis: YearBasis): number {
  return esusYears(basis).includes(year) ? year : ESUS_DEFAULT_YEAR;
}
