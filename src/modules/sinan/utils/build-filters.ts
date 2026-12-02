import type { SinanFilters } from '@/types/sinan';
import type { AgeUnit } from '../constants';
import { AGE_UNITS } from '../constants';

export type TimeFilterMode = 'none' | 'months' | 'range';
export type DateField = 'notification_date' | 'symptoms_onset_date';

export type AdvancedFiltersState = {
  timeMode: TimeFilterMode;
  months: number[];
  dateRange?: { from?: Date; to?: Date };
  dateField: DateField;
  sex: string[];
  race: number[];
  education: number[];
  ageEnabled: boolean;
  ageUnit: AgeUnit;
  ageRange: [number, number];
  pregnant: number[];
  evolution: number[];
  classification: number[];
};

export const EMPTY_ADVANCED_FILTERS: AdvancedFiltersState = {
  timeMode: 'none',
  months: [],
  dateRange: undefined,
  dateField: 'notification_date',
  sex: [],
  race: [],
  education: [],
  ageEnabled: false,
  ageUnit: 'years',
  ageRange: [0, AGE_UNITS.years.max],
  pregnant: [],
  evolution: [],
  classification: [],
};

const pad = (value: number) => String(value).padStart(2, '0');

/** Data local no formato YYYYMMDD usado pelo SINAN. */
export function toSinanDate(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Todos os dias dos meses escolhidos, em cada um dos anos consultados. */
export function datesForMonths(months: number[], years: number[]): string[] {
  const dates: string[] = [];
  [...months]
    .sort((a, b) => a - b)
    .forEach((month) => {
      years.forEach((year) => {
        for (let day = 1; day <= daysInMonth(year, month); day += 1) {
          dates.push(`${year}${pad(month)}${pad(day)}`);
        }
      });
    });
  return dates;
}

/** Todos os dias entre `from` e `to`, inclusive. */
export function datesInRange(from: Date, to: Date = from): string[] {
  const dates: string[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  while (cursor <= end) {
    dates.push(toSinanDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function ageCodes(unit: AgeUnit, [start, end]: [number, number]): number[] {
  const { prefix } = AGE_UNITS[unit];
  return Array.from({ length: end - start + 1 }, (_, index) => prefix + start + index);
}

/** Converte o estado do formulário no objeto `filters` aceito pela API (mesmas chaves do Streamlit). */
export function buildSinanFilters(state: AdvancedFiltersState, years: number[]): SinanFilters {
  const filters: SinanFilters = {};

  if (state.timeMode === 'months' && state.months.length > 0 && years.length > 0) {
    filters.notification_date = datesForMonths(state.months, years);
  }

  if (state.timeMode === 'range' && state.dateRange?.from) {
    filters[state.dateField] = datesInRange(state.dateRange.from, state.dateRange.to);
  }

  if (state.sex.length) filters.patient_sex = state.sex;
  if (state.race.length) filters.patient_race = state.race;
  if (state.education.length) filters.patient_education = state.education;
  if (state.ageEnabled) filters.patient_age_raw = ageCodes(state.ageUnit, state.ageRange);
  if (state.pregnant.length) filters.is_pregnant = state.pregnant;
  if (state.evolution.length) filters.evolution = state.evolution;
  if (state.classification.length) filters.final_classification = state.classification;

  return filters;
}

export function countActiveFilters(filters: SinanFilters): number {
  return Object.keys(filters).length;
}
