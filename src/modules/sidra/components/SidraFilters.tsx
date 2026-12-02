'use client';

import { Button, Icon, InputText, Message, Typography } from '@uigovpe/components';
import { useState } from 'react';
import { FilterPanel } from '@/components/explorer/FilterPanel';
import { Combobox } from '@/components/fields/Combobox';
import { MultiSelect } from '@/components/fields/MultiSelect';
import { SelectField } from '@/components/fields/SelectField';
import { getErrorMessage } from '@/lib/api/errors';
import { UFS } from '@/lib/constants/geo';
import type { SidraMetadata, SidraQueryParams, SidraTable } from '@/types/sidra';
import {
  buildLevelOptions,
  buildPeriodOptions,
  buildVariableOptions,
} from '../utils/sidra-options';

type SidraFiltersProps = {
  tables?: SidraTable[];
  tablesLoading: boolean;
  tablesError: unknown;
  tableId: string | null;
  onTableChange: (tableId: string) => void;
  metadata?: SidraMetadata;
  metadataLoading: boolean;
  metadataError: unknown;
  submitting: boolean;
  onSubmit: (params: SidraQueryParams) => void;
};

const ALL = 'all';

export function SidraFilters(props: SidraFiltersProps) {
  const { tables, tablesLoading, tablesError, tableId, onTableChange } = props;

  const tablesSupport = tablesError
    ? getErrorMessage(tablesError, 'Não foi possível carregar a lista de tabelas.')
    : tables
      ? `${tables.length.toLocaleString('pt-BR')} tabelas disponíveis.`
      : undefined;

  return (
    <FilterPanel
      title="Consulta"
      description="1. Escolha a tabela · 2. Defina os parâmetros · 3. Consulte"
    >
      <Combobox
        id="sidra-table"
        label="Tabela"
        loading={tablesLoading}
        options={(tables ?? []).map((table) => ({
          value: table.id,
          label: table.name,
          hint: table.id,
        }))}
        value={tableId ?? undefined}
        onChange={onTableChange}
        placeholder="Busque pelo código ou nome"
        filterPlaceholder="Ex.: 4709 ou população"
        supportText={tablesSupport}
      />

      {/* `key` reinicia o formulário ao trocar de tabela. */}
      {tableId && <SidraParamsForm key={tableId} {...props} tableId={tableId} />}
    </FilterPanel>
  );
}

function SidraParamsForm({
  tableId,
  metadata,
  metadataLoading,
  metadataError,
  submitting,
  onSubmit,
}: SidraFiltersProps & { tableId: string }) {
  const levelOptions = buildLevelOptions(metadata);
  const variableOptions = buildVariableOptions(metadata);
  const periodOptions = buildPeriodOptions(metadata?.periodo?.disponibilidade);
  const manualMode = Boolean(metadataError);

  const [level, setLevel] = useState<string>();
  const [territory, setTerritory] = useState(ALL);
  const [variables, setVariables] = useState<string[]>([]);
  const [variablesText, setVariablesText] = useState('');
  const [period, setPeriod] = useState('last');

  const selectedLevel = level ?? levelOptions[0]?.value;

  if (metadataLoading) {
    return (
      <Typography variant="p" size="sm" className="supporting-text">
        Carregando detalhes da tabela...
      </Typography>
    );
  }

  function handleSubmit() {
    const variable = manualMode ? variablesText.replace(/\s+/g, '') : variables.join(',');
    onSubmit({
      table_code: metadata?.tabela_id?.trim() || tableId,
      territorial_level: selectedLevel ?? '1',
      ibge_territorial_code: territory.trim() || ALL,
      variable: variable || undefined,
      period: period.trim() || 'last',
    });
  }

  return (
    <>
      {manualMode && (
        <Message
          severity="warn"
          text="Não foi possível carregar os detalhes desta tabela. Preencha os parâmetros manualmente."
        />
      )}

      <SelectField
        id="sidra-level"
        label="Nível territorial"
        value={selectedLevel ?? ''}
        onChange={(next) => {
          setLevel(next);
          setTerritory(ALL);
        }}
        options={levelOptions}
      />

      {selectedLevel === '3' ? (
        <SelectField
          id="sidra-territory"
          label="Território"
          value={territory}
          onChange={setTerritory}
          supportText="Escolha uma UF ou todas."
          options={[
            { value: ALL, label: 'Todas as UFs' },
            ...UFS.map((uf) => ({ value: uf.ibge ?? uf.code, label: `${uf.name} (${uf.code})` })),
          ]}
        />
      ) : (
        <InputText
          className="form-control"
          inputId="sidra-territory"
          label="Território"
          value={territory}
          placeholder="all"
          supportText="Use “all” para todos ou informe o código IBGE (ex.: 2611606 para Recife)."
          onChange={(event) => setTerritory(event.target.value)}
        />
      )}

      {manualMode || variableOptions.length === 0 ? (
        <InputText
          className="form-control"
          inputId="sidra-variables"
          label="Variáveis"
          value={variablesText}
          placeholder="Todas (ou códigos separados por vírgula)"
          onChange={(event) => setVariablesText(event.target.value)}
        />
      ) : (
        <MultiSelect
          id="sidra-variables"
          label="Variáveis"
          options={variableOptions}
          value={variables}
          onChange={setVariables}
          placeholder="Todas as variáveis"
          searchable
        />
      )}

      {manualMode ? (
        <InputText
          className="form-control"
          inputId="sidra-period"
          label="Período"
          value={period}
          placeholder="last, all ou ano (ex.: 2022)"
          onChange={(event) => setPeriod(event.target.value)}
        />
      ) : (
        <SelectField
          id="sidra-period"
          label="Período"
          value={period}
          onChange={setPeriod}
          options={periodOptions}
        />
      )}

      <Button
        type="button"
        label={submitting ? 'Consultando...' : 'Consultar dados'}
        icon={<Icon icon="search" />}
        loading={submitting}
        onClick={handleSubmit}
      />
    </>
  );
}
