import { yearRange } from '@/lib/constants/geo';
import type { YearBasis } from '@/types/cases';

/** Anos publicados no FTP do e-SUS Notifica (FINAIS: 2023; PRELIM: 2024-2025). */
export const ESUS_NOTIFICATION_YEARS = yearRange(2023, 2025);
/** Por diagnóstico, os arquivos trazem diagnósticos antigos; 2001 é o 1º ano com população estimada (IBGE). */
export const ESUS_DIAGNOSIS_YEARS = yearRange(2001, 2025);
export const ESUS_DEFAULT_YEAR = 2023;
export const ESUS_DEFAULT_DISEASE = 'DCCR';

export function esusYears(basis: YearBasis) {
  return basis === 'diagnostico' ? ESUS_DIAGNOSIS_YEARS : ESUS_NOTIFICATION_YEARS;
}
