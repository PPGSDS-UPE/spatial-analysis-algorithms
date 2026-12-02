'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import { CaseFilterFields } from '@/components/cases/CaseFilterFields';
import { FilterPanel } from '@/components/explorer/FilterPanel';
import { Combobox } from '@/components/fields/Combobox';
import { MultiSelect } from '@/components/fields/MultiSelect';
import { UfCombobox } from '@/components/fields/UfCombobox';
import { getErrorMessage } from '@/lib/api/errors';
import type { CaseFiltersState } from '@/lib/cases/filters';
import type { SystemVariable } from '@/types/pysus';
import { SINAN_YEARS } from '../constants';

type SinanFiltersProps = {
  diseases?: SystemVariable[];
  diseasesLoading: boolean;
  diseasesError: unknown;
  disease: string;
  onDiseaseChange: (value: string) => void;
  years: number[];
  onYearsChange: (value: number[]) => void;
  uf: string;
  onUfChange: (value: string) => void;
  caseFilters: CaseFiltersState;
  onCaseFiltersChange: (value: CaseFiltersState) => void;
  activeFilters: number;
  submitting: boolean;
  onSubmit: () => void;
};

export function SinanFilters({
  diseases,
  diseasesLoading,
  diseasesError,
  disease,
  onDiseaseChange,
  years,
  onYearsChange,
  uf,
  onUfChange,
  caseFilters,
  onCaseFiltersChange,
  activeFilters,
  submitting,
  onSubmit,
}: SinanFiltersProps) {
  const canSubmit = Boolean(disease) && years.length > 0;

  return (
    <FilterPanel
      onSubmit={() => canSubmit && onSubmit()}
      description="Valem para a tabela, os gráficos e o mapa."
      footer={
        <>
          <Button
            type="submit"
            label={submitting ? 'Consultando...' : 'Consultar dados'}
            icon={<Icon icon="search" />}
            loading={submitting}
            disabled={!canSubmit}
          />
          {!canSubmit && (
            <Typography variant="p" size="sm" className="supporting-text" textAlign="center">
              Escolha o agravo e pelo menos um ano.
            </Typography>
          )}
        </>
      }
    >
      <Combobox
        id="sinan-disease"
        label="Agravo / doença"
        loading={diseasesLoading}
        options={(diseases ?? []).map((item) => ({
          value: item.code,
          label: item.name,
          hint: item.code,
        }))}
        value={disease}
        onChange={onDiseaseChange}
        placeholder="Escolha o agravo"
        filterPlaceholder="Ex.: dengue, DENG..."
        supportText={
          diseasesError
            ? getErrorMessage(diseasesError, 'Não foi possível carregar os agravos.')
            : undefined
        }
      />

      <MultiSelect
        id="sinan-years"
        label="Anos"
        options={SINAN_YEARS.map((year) => ({ value: year, label: String(year) }))}
        value={years}
        onChange={(next) => onYearsChange([...next].sort((a, b) => a - b))}
        placeholder="Escolha os anos"
        supportText="Com vários anos, a tabela mostra o acumulado. Gráficos de grupos e mapa usam um ano por vez."
        searchable
      />

      <UfCombobox id="sinan-uf" value={uf} onChange={onUfChange} />

      <CaseFilterFields
        idPrefix="sinan"
        uf={uf}
        value={caseFilters}
        onChange={onCaseFiltersChange}
        activeFilters={activeFilters}
      />
    </FilterPanel>
  );
}
