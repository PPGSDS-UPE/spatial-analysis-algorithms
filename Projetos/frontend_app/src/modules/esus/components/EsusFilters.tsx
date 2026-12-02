'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import { CaseFilterFields } from '@/components/cases/CaseFilterFields';
import { FilterPanel } from '@/components/explorer/FilterPanel';
import { Combobox } from '@/components/fields/Combobox';
import { RadioGroup } from '@/components/fields/RadioGroup';
import { SelectField } from '@/components/fields/SelectField';
import { UfCombobox } from '@/components/fields/UfCombobox';
import { getErrorMessage } from '@/lib/api/errors';
import type { CaseFiltersState } from '@/lib/cases/filters';
import { YEAR_BASIS_OPTIONS } from '@/lib/constants/case-filters';
import type { YearBasis } from '@/types/cases';
import type { SystemVariable } from '@/types/pysus';
import { esusYears } from '../constants';

type EsusFiltersProps = {
  diseases?: SystemVariable[];
  diseasesLoading: boolean;
  diseasesError: unknown;
  disease: string;
  onDiseaseChange: (value: string) => void;
  yearBasis: YearBasis;
  onYearBasisChange: (value: YearBasis) => void;
  year: number;
  onYearChange: (value: number) => void;
  uf: string;
  onUfChange: (value: string) => void;
  caseFilters: CaseFiltersState;
  onCaseFiltersChange: (value: CaseFiltersState) => void;
  activeFilters: number;
  submitting: boolean;
  onSubmit: () => void;
};

export function EsusFilters({
  diseases,
  diseasesLoading,
  diseasesError,
  disease,
  onDiseaseChange,
  yearBasis,
  onYearBasisChange,
  year,
  onYearChange,
  uf,
  onUfChange,
  caseFilters,
  onCaseFiltersChange,
  activeFilters,
  submitting,
  onSubmit,
}: EsusFiltersProps) {
  const canSubmit = Boolean(disease);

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
              Escolha o agravo.
            </Typography>
          )}
        </>
      }
    >
      <Combobox
        id="esus-disease"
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
        filterPlaceholder="Ex.: Chagas, DCCR..."
        supportText={
          diseasesError
            ? getErrorMessage(diseasesError, 'Não foi possível carregar os agravos.')
            : undefined
        }
      />

      <RadioGroup
        name="esus-year-basis"
        legend="Contar casos pelo ano de"
        options={YEAR_BASIS_OPTIONS}
        value={yearBasis}
        onChange={onYearBasisChange}
      />

      <SelectField
        id="esus-year"
        label="Ano"
        value={String(year)}
        onChange={(next) => onYearChange(Number(next))}
        options={esusYears(yearBasis).map((item) => ({ value: String(item), label: String(item) }))}
        supportText={
          yearBasis === 'diagnostico'
            ? 'Casos com ano de diagnóstico (ANO_DIAG) igual ao escolhido, notificados nesse ano ou depois. É o critério dos boletins epidemiológicos.'
            : 'Casos notificados no ano (arquivo anual do e-SUS). Dados de 2024 em diante são preliminares.'
        }
      />

      <UfCombobox id="esus-uf" value={uf} onChange={onUfChange} />

      <CaseFilterFields
        idPrefix="esus"
        uf={uf}
        value={caseFilters}
        onChange={onCaseFiltersChange}
        activeFilters={activeFilters}
      />
    </FilterPanel>
  );
}
