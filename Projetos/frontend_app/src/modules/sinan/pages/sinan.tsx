'use client';

import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { Suspense, useMemo, useState } from 'react';
import { CaseCharts } from '@/components/cases/CaseCharts';
import { PrevalenceMapPanel } from '@/components/cases/PrevalenceMapPanel';
import { DataTable } from '@/components/data-table/DataTable';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { ResultSummary } from '@/components/explorer/ResultSummary';
import { RESULT_TABS, ResultsTabs } from '@/components/explorer/ResultsTabs';
import { PageHeader } from '@/components/layout/PageHeader';
import { useGeoNames } from '@/hooks/useGeoNames';
import type { CaseFiltersState } from '@/lib/cases/filters';
import {
  buildCaseFilterParams,
  countCaseFilters,
  describeCaseFilters,
  EMPTY_CASE_FILTERS,
} from '@/lib/cases/filters';
import { DEFAULT_UF, getUfName } from '@/lib/constants/geo';
import type { PrevalenceParams } from '@/types/cases';
import { SinanFilters } from '../components/SinanFilters';
import { SINAN_DEFAULT_DISEASE, SINAN_DEFAULT_YEARS, SINAN_DISEASES } from '../constants';
import { useSinanData, useSinanVariables } from '../hooks/useSinan';

const searchParams = {
  agravo: parseAsString.withDefault(SINAN_DEFAULT_DISEASE),
  anos: parseAsArrayOf(parseAsInteger).withDefault(SINAN_DEFAULT_YEARS),
  uf: parseAsString.withDefault(DEFAULT_UF),
  aba: parseAsStringLiteral(RESULT_TABS).withDefault('tabela'),
};

function formatYears(years: number[]) {
  return [...years].sort((a, b) => a - b).join(', ');
}

function SinanExplorer() {
  const [query, setQuery] = useQueryStates(searchParams);
  const variables = useSinanVariables();
  const data = useSinanData();
  const [caseFilters, setCaseFilters] = useState<CaseFiltersState>(EMPTY_CASE_FILTERS);

  const geoName = useGeoNames(data.params?.states?.[0]);
  const currentGeoName = useGeoNames(query.uf);

  /** Acrescenta o nome do município ao lado do código, na tabela e no CSV. */
  const tableRows = useMemo(
    () =>
      data.data?.map(({ geo_code, ...rest }) => ({
        Município: geoName(geo_code),
        geo_code,
        ...rest,
      })),
    [data.data, geoName]
  );

  // Como no e-SUS: a caixa de seleção lista só os agravos da doença de Chagas, já com o padrão marcado.
  const diseases = useMemo(
    () => variables.data?.variables.filter((item) => SINAN_DISEASES.includes(item.code)),
    [variables.data]
  );
  const disease = SINAN_DISEASES.includes(query.agravo) ? query.agravo : SINAN_DEFAULT_DISEASE;
  const diseaseName = (code?: string) =>
    diseases?.find((item) => item.code === code)?.name ?? code ?? '';

  const filterParams = useMemo(() => buildCaseFilterParams(caseFilters), [caseFilters]);
  const activeFilters = countCaseFilters(filterParams);
  const filtersText = describeCaseFilters(filterParams, (code) => String(currentGeoName(code)));

  function handleSubmit() {
    data.run({ disease_code: disease, years: query.anos, states: [query.uf], ...filterParams });
    void setQuery({ aba: 'tabela' });
  }

  function handleUfChange(uf: string) {
    // Os municípios marcados são do estado anterior.
    setCaseFilters((current) => ({ ...current, municipalities: [] }));
    void setQuery({ uf });
  }

  const singleYear = query.anos.length === 1 ? query.anos[0] : null;
  const prevalenceRequest: PrevalenceParams | null = singleYear
    ? {
        state: query.uf,
        year: singleYear,
        disease_code: disease,
        source: 'sinan',
        ...filterParams,
      }
    : null;
  const prevalenceDisabledReason =
    'Escolha um único ano nos filtros (mapa e gráficos de grupos usam um ano por vez).';
  const prevalenceCaption = (metricLabel?: string) =>
    [
      `${diseaseName(disease)}${metricLabel ? ` (${metricLabel})` : ''} — ${getUfName(query.uf)}/${singleYear ?? ''}`,
      filtersText && `Filtros: ${filtersText}`,
    ]
      .filter(Boolean)
      .join(' — ');

  return (
    <ExplorerLayout
      filters={
        <SinanFilters
          diseases={diseases}
          diseasesLoading={variables.isPending}
          diseasesError={variables.error}
          disease={disease}
          onDiseaseChange={(agravo) => void setQuery({ agravo })}
          years={query.anos}
          onYearsChange={(anos) => void setQuery({ anos })}
          uf={query.uf}
          onUfChange={handleUfChange}
          caseFilters={caseFilters}
          onCaseFiltersChange={setCaseFilters}
          activeFilters={activeFilters}
          submitting={data.loading}
          onSubmit={handleSubmit}
        />
      }
    >
      <ResultsTabs
        value={query.aba}
        onChange={(aba) => void setQuery({ aba })}
        table={
          <ResultPanel
            idle={data.idle}
            loading={data.loading}
            error={data.error}
            isEmpty={!data.data?.length}
            onRetry={data.retry}
            idleIcon="table_rows"
            idleTitle="Pronto para consultar"
            idleDescription="Escolha os anos e o estado nos filtros. Os filtros de casos são opcionais."
            loadingTitle="Consultando o SINAN..."
            loadingDescription="O primeiro acesso a um agravo/ano baixa os arquivos do DATASUS e pode levar alguns minutos."
          >
            {data.data && data.params && (
              <div className="stack">
                <ResultSummary
                  items={[
                    { label: 'Agravo', value: diseaseName(data.params.disease_code) },
                    { label: 'Anos', value: formatYears(data.params.years) },
                    { label: 'Estado', value: getUfName(data.params.states?.[0] ?? '') },
                    { label: 'Municípios', value: data.data.length.toLocaleString('pt-BR') },
                    {
                      label: 'Casos',
                      value: data.data
                        .reduce((sum, row) => sum + (Number(row.total_cases) || 0), 0)
                        .toLocaleString('pt-BR'),
                    },
                    ...(countCaseFilters(data.params)
                      ? [
                          {
                            label: 'Filtros',
                            value: describeCaseFilters(data.params, (code) =>
                              String(geoName(code))
                            ),
                          },
                        ]
                      : []),
                  ]}
                />
                <DataTable
                  rows={tableRows ?? []}
                  exportName={`sinan-${data.params.disease_code}-${data.params.states?.[0] ?? ''}-${data.params.years.join('-')}`}
                />
              </div>
            )}
          </ResultPanel>
        }
        charts={
          <CaseCharts
            rows={data.loading ? undefined : data.data}
            geoName={geoName}
            request={prevalenceRequest}
            disabledReason={prevalenceDisabledReason}
            caption={prevalenceCaption()}
          />
        }
        map={
          <PrevalenceMapPanel
            idPrefix="sinan"
            request={prevalenceRequest}
            disabledReason={prevalenceDisabledReason}
            caption={prevalenceCaption}
          />
        }
      />
    </ExplorerLayout>
  );
}

export default function SinanPage() {
  return (
    <section className="page" aria-label="SINAN">
      <PageHeader
        title="SINAN · Doença de Chagas aguda"
        description="Casos notificados e prevalência por município, com filtros por município de residência e perfil do paciente."
      />
      <Suspense>
        <SinanExplorer />
      </Suspense>
    </section>
  );
}
