'use client';

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { Suspense, useState } from 'react';
import { DataTable } from '@/components/data-table/DataTable';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { ResultSummary } from '@/components/explorer/ResultSummary';
import { RESULT_TABS, ResultsTabs } from '@/components/explorer/ResultsTabs';
import { SystemFilters } from '@/components/explorer/SystemFilters';
import { SelectField } from '@/components/fields/SelectField';
import { PageHeader } from '@/components/layout/PageHeader';
import type { MapStyle } from '@/components/map/MapStyleFields';
import { MapStyleFields } from '@/components/map/MapStyleFields';
import { MapPanel } from '@/components/map/MapPanel';
import { DEFAULT_UF, getUfName } from '@/lib/constants/geo';
import { DEFAULT_MAP_STYLE } from '@/lib/constants/map-options';
import { BIRTH_METRICS, SINASC_DEFAULT_YEAR, SINASC_YEARS } from '../constants';
import { useBirthRateMap, useSinascData, useSinascVariables } from '../hooks/useSinasc';

const searchParams = {
  grupo: parseAsString,
  ano: parseAsInteger.withDefault(SINASC_DEFAULT_YEAR),
  uf: parseAsString.withDefault(DEFAULT_UF),
  aba: parseAsStringLiteral(RESULT_TABS).withDefault('tabela'),
};

function SinascExplorer() {
  const [filters, setFilters] = useQueryStates(searchParams);
  const variables = useSinascVariables();
  const data = useSinascData();
  const map = useBirthRateMap();

  const [metric, setMetric] = useState(BIRTH_METRICS[0].value);
  const [style, setStyle] = useState<MapStyle>(DEFAULT_MAP_STYLE);

  const group = filters.grupo ?? variables.data?.variables[0]?.code ?? '';

  function handleSubmit() {
    data.run({ group_code: group, years: [filters.ano], states: [filters.uf] });
    void setFilters({ aba: 'tabela' });
  }

  function handleGenerateMap() {
    map.run({
      state: filters.uf,
      year: filters.ano,
      metric,
      group_code: group || undefined,
      ...style,
      legend_label: style.legend_label.trim() || undefined,
    });
  }

  const metricLabel = BIRTH_METRICS.find((item) => item.value === map.params?.metric)?.label;

  return (
    <ExplorerLayout
      filters={
        <SystemFilters
          idPrefix="sinasc"
          groupLabel="Base de dados"
          variables={variables.data?.variables}
          variablesLoading={variables.isPending}
          variablesError={variables.error}
          group={group}
          onGroupChange={(grupo) => void setFilters({ grupo })}
          years={SINASC_YEARS}
          year={filters.ano}
          onYearChange={(ano) => void setFilters({ ano })}
          uf={filters.uf}
          onUfChange={(uf) => void setFilters({ uf })}
          submitting={data.loading}
          onSubmit={handleSubmit}
        />
      }
    >
      <ResultsTabs
        value={filters.aba}
        onChange={(aba) => void setFilters({ aba })}
        table={
          <ResultPanel
            idle={data.idle}
            loading={data.loading}
            error={data.error}
            isEmpty={!data.data?.rows.length}
            onRetry={data.retry}
            idleIcon="table_rows"
            idleTitle="Pronto para consultar"
            idleDescription="Escolha a base, o ano e o estado nos filtros e clique em “Consultar dados”."
            loadingTitle="Consultando o SINASC..."
            loadingDescription="O primeiro acesso a um ano/estado baixa os arquivos do DATASUS e pode demorar."
          >
            {data.data && data.params && (
              <div className="stack">
                <ResultSummary
                  items={[
                    { label: 'Municípios', value: data.data.rows.length.toLocaleString('pt-BR') },
                    { label: 'Ano', value: data.params.years.join(', ') },
                    { label: 'Estado', value: getUfName(data.params.states?.[0] ?? '') },
                  ]}
                />
                <DataTable
                  rows={data.data.rows}
                  exportName={`sinasc-${data.params.states?.[0]}-${data.params.years[0]}`}
                />
              </div>
            )}
          </ResultPanel>
        }
        map={
          <MapPanel
            onGenerate={handleGenerateMap}
            idle={map.idle}
            loading={map.loading}
            error={map.error}
            onRetry={map.retry}
            image={map.data}
            caption={
              map.params
                ? `${metricLabel} — ${getUfName(map.params.state)} (${map.params.year})`
                : undefined
            }
            options={
              <div className="stack">
                <SelectField
                  id="sinasc-metric"
                  label="Indicador"
                  value={metric}
                  onChange={setMetric}
                  options={BIRTH_METRICS}
                />
                <MapStyleFields idPrefix="sinasc-map" value={style} onChange={setStyle} />
              </div>
            }
          />
        }
      />
    </ExplorerLayout>
  );
}

export default function SinascPage() {
  return (
    <section className="page" aria-label="SINASC">
      <PageHeader
        title="SINASC · Nascidos vivos"
        description="Nascimentos por município, perfil das mães e taxa de natalidade."
      />
      <Suspense>
        <SinascExplorer />
      </Suspense>
    </section>
  );
}
