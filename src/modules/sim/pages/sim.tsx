'use client';

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { Suspense, useState } from 'react';
import { DataTable } from '@/components/data-table/DataTable';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { ResultSummary } from '@/components/explorer/ResultSummary';
import { RESULT_TABS, ResultsTabs } from '@/components/explorer/ResultsTabs';
import { SystemFilters } from '@/components/explorer/SystemFilters';
import { NumberField } from '@/components/fields/NumberField';
import { SelectField } from '@/components/fields/SelectField';
import { PageHeader } from '@/components/layout/PageHeader';
import { MapPanel } from '@/components/map/MapPanel';
import { DEFAULT_UF, getUfName, yearRange } from '@/lib/constants/geo';
import type { MortalityMapParams } from '@/types/maps';
import { useMortalityMap, useSimData, useSimVariables } from '../hooks/useSim';

/** A API devolve nomes curtos (DO/DOR); cada base cobre um período diferente. */
const SIM_GROUPS: Record<string, { label: string; years: number[]; defaultYear: number }> = {
  CID10: {
    label: 'Declarações de óbito (CID-10, 1996+)',
    years: yearRange(1996, 2024),
    defaultYear: 2022,
  },
  CID9: {
    label: 'Declarações de óbito (CID-9, até 1995)',
    years: yearRange(1979, 1995),
    defaultYear: 1995,
  },
};
const FALLBACK_YEARS = SIM_GROUPS.CID10.years;

const MORTALITY_METRICS: Array<{ value: MortalityMapParams['metric']; label: string }> = [
  { value: 'mortality_rate', label: 'Taxa de mortalidade' },
  { value: 'total_deaths', label: 'Total de óbitos' },
];

const searchParams = {
  grupo: parseAsString,
  ano: parseAsInteger.withDefault(2022),
  uf: parseAsString.withDefault(DEFAULT_UF),
  aba: parseAsStringLiteral(RESULT_TABS).withDefault('tabela'),
};

function SimExplorer() {
  const [filters, setFilters] = useQueryStates(searchParams);
  const variables = useSimVariables();
  const data = useSimData();
  const map = useMortalityMap();

  const [metric, setMetric] = useState<MortalityMapParams['metric']>('mortality_rate');
  const [denominator, setDenominator] = useState(1000);

  const group = filters.grupo ?? variables.data?.variables[0]?.code ?? '';
  const groupOptions = variables.data?.variables.map((item) => ({
    ...item,
    name: SIM_GROUPS[item.code]?.label ?? item.name,
  }));
  const years = SIM_GROUPS[group]?.years ?? FALLBACK_YEARS;

  function handleGroupChange(grupo: string) {
    const config = SIM_GROUPS[grupo];
    const ano = config && !config.years.includes(filters.ano) ? config.defaultYear : filters.ano;
    void setFilters({ grupo, ano });
  }

  function handleSubmit() {
    data.run({ group_code: group, years: [filters.ano], states: [filters.uf] });
    void setFilters({ aba: 'tabela' });
  }

  function handleGenerateMap() {
    map.run({ state: filters.uf, year: filters.ano, metric, denominator, group_code: group });
  }

  const validDenominator = Number.isFinite(denominator) && denominator > 0;
  const mapMetricLabel = MORTALITY_METRICS.find((item) => item.value === map.params?.metric)?.label;

  return (
    <ExplorerLayout
      filters={
        <SystemFilters
          idPrefix="sim"
          groupLabel="Base de dados"
          variables={groupOptions}
          variablesLoading={variables.isPending}
          variablesError={variables.error}
          group={group}
          onGroupChange={handleGroupChange}
          years={years}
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
            loadingTitle="Consultando o SIM..."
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
                  exportName={`sim-${data.params.states?.[0]}-${data.params.years[0]}`}
                />
              </div>
            )}
          </ResultPanel>
        }
        map={
          <MapPanel
            onGenerate={handleGenerateMap}
            canGenerate={validDenominator || metric === 'total_deaths'}
            disabledReason="Informe uma base populacional maior que zero."
            idle={map.idle}
            loading={map.loading}
            error={map.error}
            onRetry={map.retry}
            image={map.data}
            caption={
              map.params
                ? `${mapMetricLabel} — ${getUfName(map.params.state)} (${map.params.year})`
                : undefined
            }
            options={
              <div className="form-grid">
                <SelectField
                  id="sim-metric"
                  label="Indicador"
                  value={metric}
                  onChange={(next) => setMetric(next as MortalityMapParams['metric'])}
                  options={MORTALITY_METRICS}
                />
                {metric === 'mortality_rate' && (
                  <NumberField
                    id="sim-denominator"
                    label="Base populacional"
                    value={denominator}
                    onChange={setDenominator}
                    min={1}
                    step={1000}
                    supportText="Óbitos a cada N habitantes (ex.: 1.000)."
                  />
                )}
              </div>
            }
          />
        }
      />
    </ExplorerLayout>
  );
}

export default function SimPage() {
  return (
    <section className="page" aria-label="SIM">
      <PageHeader
        title="SIM · Mortalidade"
        description="Óbitos por município e taxa de mortalidade a partir das declarações de óbito."
      />
      <Suspense>
        <SimExplorer />
      </Suspense>
    </section>
  );
}
