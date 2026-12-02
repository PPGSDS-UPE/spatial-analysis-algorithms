'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import { FilterPanel } from '@/components/explorer/FilterPanel';
import { Combobox } from '@/components/fields/Combobox';
import { MultiSelect } from '@/components/fields/MultiSelect';
import { UfCombobox } from '@/components/fields/UfCombobox';
import { getErrorMessage } from '@/lib/api/errors';
import type { SystemVariable } from '@/types/pysus';
import { SINAN_YEARS } from '../constants';
import type { AdvancedFiltersState } from '../utils/build-filters';
import { AdvancedFilters } from './AdvancedFilters';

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
  advanced: AdvancedFiltersState;
  onAdvancedChange: (value: AdvancedFiltersState) => void;
  activeFilters: number;
  onClearAdvanced: () => void;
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
  advanced,
  onAdvancedChange,
  activeFilters,
  onClearAdvanced,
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
        supportText="Com vários anos, a tabela e o mapa mostram o acumulado."
        searchable
      />

      <UfCombobox id="sinan-uf" value={uf} onChange={onUfChange} allowBrazil />

      <div className="stack">
        <div className="row row--between">
          <Typography variant="p" fontWeight="medium">
            Filtros avançados
            {activeFilters > 0 && ` (${activeFilters} ${activeFilters === 1 ? 'ativo' : 'ativos'})`}
          </Typography>
          {activeFilters > 0 && (
            <Button
              type="button"
              label="Limpar"
              icon={<Icon icon="filter_alt_off" />}
              text
              onClick={onClearAdvanced}
            />
          )}
        </div>
        <AdvancedFilters value={advanced} onChange={onAdvancedChange} years={years} />
      </div>
    </FilterPanel>
  );
}
