'use client';

import { Accordion, InputSwitch } from '@uigovpe/components';
import { DateRangePicker } from '@/components/fields/DateRangePicker';
import { MultiSelect } from '@/components/fields/MultiSelect';
import { NumberField } from '@/components/fields/NumberField';
import { RadioGroup } from '@/components/fields/RadioGroup';
import { SelectField } from '@/components/fields/SelectField';
import type { AgeUnit } from '../constants';
import {
  AGE_UNITS,
  CLASSIFICATION_OPTIONS,
  EDUCATION_OPTIONS,
  EVOLUTION_OPTIONS,
  MONTHS,
  PREGNANCY_OPTIONS,
  RACE_OPTIONS,
  SEX_OPTIONS,
} from '../constants';
import type { AdvancedFiltersState, DateField, TimeFilterMode } from '../utils/build-filters';

type AdvancedFiltersProps = {
  value: AdvancedFiltersState;
  onChange: (value: AdvancedFiltersState) => void;
  years: number[];
};

const TIME_MODES: Array<{ value: TimeFilterMode; label: string }> = [
  { value: 'none', label: 'Ano todo' },
  { value: 'months', label: 'Meses' },
  { value: 'range', label: 'Intervalo' },
];

const AGE_UNIT_OPTIONS = (Object.keys(AGE_UNITS) as AgeUnit[]).map((unit) => ({
  value: unit,
  label: AGE_UNITS[unit].label,
}));

function withCount(title: string, count: number) {
  return count > 0 ? `${title} (${count})` : title;
}

export function AdvancedFilters({ value, onChange, years }: AdvancedFiltersProps) {
  function update<K extends keyof AdvancedFiltersState>(key: K, next: AdvancedFiltersState[K]) {
    onChange({ ...value, [key]: next });
  }

  const minYear = years.length ? Math.min(...years) : undefined;
  const maxYear = years.length ? Math.max(...years) : undefined;
  const ageUnit = AGE_UNITS[value.ageUnit];

  const timeCount =
    (value.timeMode === 'months' && value.months.length > 0) ||
    (value.timeMode === 'range' && value.dateRange?.from)
      ? 1
      : 0;
  const patientCount =
    [value.sex, value.race, value.education].filter((list) => list.length > 0).length +
    (value.ageEnabled ? 1 : 0);
  const clinicalCount = [value.pregnant, value.evolution, value.classification].filter(
    (list) => list.length > 0
  ).length;

  function setAge(index: 0 | 1, next: number) {
    const bounded = Math.min(Math.max(Number.isFinite(next) ? next : 0, 0), ageUnit.max);
    const range: [number, number] = [...value.ageRange];
    range[index] = bounded;
    if (range[0] > range[1]) range[index === 0 ? 1 : 0] = bounded;
    update('ageRange', range);
  }

  const timeContent = (
    <div className="stack">
      <RadioGroup
        name="sinan-time-mode"
        legend="Filtrar datas por"
        options={TIME_MODES}
        value={value.timeMode}
        onChange={(next) => update('timeMode', next)}
      />
      {value.timeMode === 'months' && (
        <MultiSelect
          id="sinan-months"
          label="Meses"
          options={MONTHS}
          value={value.months}
          onChange={(next) => update('months', next)}
          placeholder="Escolha os meses"
          supportText="Aplicado à data de notificação, em todos os anos."
        />
      )}
      {value.timeMode === 'range' && (
        <>
          <DateRangePicker
            id="sinan-range"
            label="Intervalo de datas"
            value={value.dateRange}
            onChange={(range) => update('dateRange', range)}
            minDate={minYear ? new Date(minYear, 0, 1) : undefined}
            maxDate={maxYear ? new Date(maxYear, 11, 31) : undefined}
            supportText="Limitado aos anos escolhidos."
          />
          <SelectField
            id="sinan-date-field"
            label="Aplicar em"
            value={value.dateField}
            onChange={(next) => update('dateField', next as DateField)}
            options={[
              { value: 'notification_date', label: 'Data de notificação' },
              { value: 'symptoms_onset_date', label: 'Data dos primeiros sintomas' },
            ]}
          />
        </>
      )}
    </div>
  );

  const patientContent = (
    <div className="stack">
      <MultiSelect
        id="sinan-sex"
        label="Sexo"
        options={SEX_OPTIONS}
        value={value.sex}
        onChange={(next) => update('sex', next)}
      />
      <MultiSelect
        id="sinan-race"
        label="Raça/cor"
        options={RACE_OPTIONS}
        value={value.race}
        onChange={(next) => update('race', next)}
      />
      <MultiSelect
        id="sinan-education"
        label="Escolaridade"
        options={EDUCATION_OPTIONS}
        value={value.education}
        onChange={(next) => update('education', next)}
      />
      <InputSwitch
        inputId="sinan-age-enabled"
        label="Filtrar por faixa etária"
        checked={value.ageEnabled}
        onChange={(event) => update('ageEnabled', event.value)}
      />
      {value.ageEnabled && (
        <>
          <RadioGroup
            name="sinan-age-unit"
            legend="Unidade de idade"
            options={AGE_UNIT_OPTIONS}
            value={value.ageUnit}
            onChange={(unit) =>
              onChange({ ...value, ageUnit: unit, ageRange: [0, AGE_UNITS[unit].max] })
            }
          />
          <div className="form-grid">
            <NumberField
              id="sinan-age-from"
              label={`De (${ageUnit.label.toLowerCase()})`}
              value={value.ageRange[0]}
              min={0}
              max={ageUnit.max}
              onChange={(next) => setAge(0, next)}
            />
            <NumberField
              id="sinan-age-to"
              label={`Até (${ageUnit.label.toLowerCase()})`}
              value={value.ageRange[1]}
              min={0}
              max={ageUnit.max}
              onChange={(next) => setAge(1, next)}
            />
          </div>
        </>
      )}
    </div>
  );

  const clinicalContent = (
    <div className="stack">
      <MultiSelect
        id="sinan-pregnant"
        label="Gestante"
        options={PREGNANCY_OPTIONS}
        value={value.pregnant}
        onChange={(next) => update('pregnant', next)}
      />
      <MultiSelect
        id="sinan-evolution"
        label="Evolução do caso"
        options={EVOLUTION_OPTIONS}
        value={value.evolution}
        onChange={(next) => update('evolution', next)}
      />
      <MultiSelect
        id="sinan-classification"
        label="Classificação final"
        options={CLASSIFICATION_OPTIONS}
        value={value.classification}
        onChange={(next) => update('classification', next)}
        supportText="Os códigos variam conforme o agravo (dicionário do SINAN)."
      />
    </div>
  );

  return (
    <div className="compact-accordion">
      <Accordion
        multiple
        preserveContent
        items={[
          { key: 'time', header: withCount('Período', timeCount), content: timeContent },
          { key: 'patient', header: withCount('Paciente', patientCount), content: patientContent },
          {
            key: 'clinical',
            header: withCount('Clínico', clinicalCount),
            content: clinicalContent,
          },
        ]}
      />
    </div>
  );
}
