'use client';

import { Button, Icon } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { Combobox } from '@/components/fields/Combobox';
import { SelectField } from '@/components/fields/SelectField';
import { UfCombobox } from '@/components/fields/UfCombobox';
import { getErrorMessage } from '@/lib/api/errors';
import type { SystemVariable } from '@/types/pysus';
import { FilterPanel } from './FilterPanel';

type SystemFiltersProps = {
  idPrefix: string;
  groupLabel: string;
  variables?: SystemVariable[];
  variablesLoading: boolean;
  variablesError: unknown;
  group: string;
  onGroupChange: (value: string) => void;
  years: number[];
  year: number;
  onYearChange: (value: number) => void;
  uf: string;
  onUfChange: (value: string) => void;
  submitting: boolean;
  onSubmit: () => void;
  children?: ReactNode;
};

/** Filtros comuns de SIM e SINASC: grupo de dados, ano e UF. */
export function SystemFilters({
  idPrefix,
  groupLabel,
  variables,
  variablesLoading,
  variablesError,
  group,
  onGroupChange,
  years,
  year,
  onYearChange,
  uf,
  onUfChange,
  submitting,
  onSubmit,
  children,
}: SystemFiltersProps) {
  return (
    <FilterPanel
      onSubmit={onSubmit}
      description="Valem para a tabela e para o mapa."
      footer={
        <Button
          type="submit"
          label={submitting ? 'Consultando...' : 'Consultar dados'}
          icon={<Icon icon="search" />}
          loading={submitting}
          disabled={!group}
        />
      }
    >
      <Combobox
        id={`${idPrefix}-group`}
        label={groupLabel}
        loading={variablesLoading}
        options={(variables ?? []).map((variable) => ({
          value: variable.code,
          label: variable.name,
          hint: variable.code,
        }))}
        value={group}
        onChange={onGroupChange}
        supportText={
          variablesError
            ? getErrorMessage(variablesError, 'Não foi possível carregar as opções.')
            : undefined
        }
      />
      <SelectField
        id={`${idPrefix}-year`}
        label="Ano"
        value={String(year)}
        onChange={(next) => onYearChange(Number(next))}
        options={years.map((item) => ({ value: String(item), label: String(item) }))}
      />
      <UfCombobox id={`${idPrefix}-uf`} value={uf} onChange={onUfChange} />
      {children}
    </FilterPanel>
  );
}
