'use client';

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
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
import type { CaseFilterParams, PrevalenceParams, YearBasis } from '@/types/cases';
import { EsusFilters } from '../components/EsusFilters';
import { ESUS_DEFAULT_DISEASE, ESUS_DEFAULT_YEAR } from '../constants';
import { useEsusData, useEsusVariables } from '../hooks/useEsus';
import { yearForBasis } from '../utils/year';

const YEAR_BASES = ['notificacao', 'diagnostico'] as const;

const searchParams = {
  agravo: parseAsString.withDefault(ESUS_DEFAULT_DISEASE),
  ano: parseAsInteger.withDefault(ESUS_DEFAULT_YEAR),
  base: parseAsStringLiteral(YEAR_BASES).withDefault('notificacao'),
  uf: parseAsString.withDefault(DEFAULT_UF),
  aba: parseAsStringLiteral(RESULT_TABS).withDefault('tabela'),
};

function EsusExplorer() {
  const [query, setQuery] = useQueryStates(searchParams);
  const variables = useEsusVariables();
  const data = useEsusData();
  const [caseFilters, setCaseFilters] = useState<CaseFiltersState>(EMPTY_CASE_FILTERS);

  const geoName = useGeoNames(data.params?.states?.[0]);
  const currentGeoName = useGeoNames(query.uf);

  const tableRows = useMemo(
    () =>
      data.data?.map(({ geo_code, ...rest }) => ({
        Município: geoName(geo_code),
        geo_code,
        ...rest,
      })),
    [data.data, geoName]
  );

  const diseases = variables.data?.variables;
  const disease = query.agravo;
  const diseaseName = (code?: string) =>
    diseases?.find((item) => item.code === code)?.name ?? code ?? '';

  const year = yearForBasis(query.ano, query.base);
  const filterParams = useMemo<CaseFilterParams>(
    () => ({
      ...buildCaseFilterParams(caseFilters),
      ...(query.base === 'diagnostico' ? { year_basis: 'diagnostico' as const } : {}),
    }),
    [caseFilters, query.base]
  );
  const activeFilters = countCaseFilters(filterParams);
  const filtersText = describeCaseFilters(filterParams, (code) => String(currentGeoName(code)));

  function handleSubmit() {
    data.run({ disease_code: disease, years: [year], states: [query.uf], ...filterParams });
    void setQuery({ aba: 'tabela' });
  }

  function handleUfChange(uf: string) {
    setCaseFilters((current) => ({ ...current, municipalities: [] }));
    void setQuery({ uf });
  }

  function handleYearBasisChange(base: YearBasis) {
    void setQuery({ base, ano: yearForBasis(query.ano, base) });
  }

  const prevalenceRequest: PrevalenceParams | null = disease
    ? { state: query.uf, year, disease_code: disease, source: 'esus', ...filterParams }
    : null;
  const prevalenceCaption = (metricLabel?: string) =>
    [
      `${diseaseName(disease)}${metricLabel ? ` (${metricLabel})` : ''} — ${getUfName(query.uf)}/${year}`,
      filtersText && `Filtros: ${filtersText}`,
    ]
      .filter(Boolean)
      .join(' — ');

  return (
    <ExplorerLayout
      filters={
        <EsusFilters
          diseases={diseases}
          diseasesLoading={variables.isPending}
          diseasesError={variables.error}
          disease={disease}
          onDiseaseChange={(agravo) => void setQuery({ agravo })}
          yearBasis={query.base}
          onYearBasisChange={handleYearBasisChange}
          year={year}
          onYearChange={(ano) => void setQuery({ ano })}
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
            idleDescription="Escolha o agravo, o ano e o estado nos filtros. Os casos são contados pelo município de residência."
            loadingTitle="Consultando o e-SUS Notifica..."
            loadingDescription="O primeiro acesso baixa os arquivos do FTP do DATASUS; por ano de diagnóstico, são lidos vários arquivos anuais."
          >
            {data.data && data.params && (
              <div className="stack">
                <ResultSummary
                  items={[
                    { label: 'Agravo', value: diseaseName(data.params.disease_code) },
                    {
                      label:
                        data.params.year_basis === 'diagnostico'
                          ? 'Ano de diagnóstico'
                          : 'Ano de notificação',
                      value: data.params.years.join(', '),
                    },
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
                            value: describeCaseFilters(
                              { ...data.params, year_basis: undefined },
                              (code) => String(geoName(code))
                            ),
                          },
                        ]
                      : []),
                  ]}
                />
                <DataTable
                  rows={tableRows ?? []}
                  exportName={`esus-${data.params.disease_code}-${data.params.states?.[0] ?? ''}-${data.params.years.join('-')}${data.params.year_basis === 'diagnostico' ? '-diagnostico' : ''}`}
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
            disabledReason="Escolha o agravo nos filtros."
            caption={prevalenceCaption()}
          />
        }
        map={
          <PrevalenceMapPanel
            idPrefix="esus"
            request={prevalenceRequest}
            disabledReason="Escolha o agravo nos filtros."
            caption={prevalenceCaption}
          />
        }
      />
    </ExplorerLayout>
  );
}

export default function EsusPage() {
  return (
    <section className="page" aria-label="e-SUS Notifica">
      <PageHeader
        title="e-SUS Notifica · Doença de Chagas crônica"
        description="Casos por município de residência, por ano de notificação ou de diagnóstico, com filtros por município e perfil do paciente. Fonte: FTP DATASUS/e-SUS Notifica."
      />
      <Suspense>
        <EsusExplorer />
      </Suspense>
    </section>
  );
}
