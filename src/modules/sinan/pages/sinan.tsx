'use client';

import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/data-table/DataTable';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { ResultSummary } from '@/components/explorer/ResultSummary';
import { RESULT_TABS, ResultsTabs } from '@/components/explorer/ResultsTabs';
import { PageHeader } from '@/components/layout/PageHeader';
import { MapPanel } from '@/components/map/MapPanel';
import { useGeoNames } from '@/hooks/useGeoNames';
import { BRAZIL, DEFAULT_UF, getUfName } from '@/lib/constants/geo';
import { DEFAULT_MAP_STYLE } from '@/lib/constants/map-options';
import { SinanCharts } from '../components/SinanCharts';
import { SinanFilters } from '../components/SinanFilters';
import type { SinanMapSettings } from '../components/SinanMapOptions';
import { SinanMapOptions } from '../components/SinanMapOptions';
import { INCIDENCE_METRICS, SINAN_DEFAULT_YEARS } from '../constants';
import { useIncidenceMap, useSinanData, useSinanVariables } from '../hooks/useSinan';
import { evolutionKey, useSinanMonthlyEvolution } from '../hooks/useSinanMonthlyEvolution';
import type { AdvancedFiltersState } from '../utils/build-filters';
import {
  buildSinanFilters,
  countActiveFilters,
  EMPTY_ADVANCED_FILTERS,
} from '../utils/build-filters';

const searchParams = {
  agravo: parseAsString,
  anos: parseAsArrayOf(parseAsInteger).withDefault(SINAN_DEFAULT_YEARS),
  uf: parseAsString.withDefault(DEFAULT_UF),
  aba: parseAsStringLiteral(RESULT_TABS).withDefault('tabela'),
};

const DEFAULT_MAP_SETTINGS: SinanMapSettings = {
  mapType: 'incidence',
  denominator: 100_000,
  brLevel: 'state',
  style: DEFAULT_MAP_STYLE,
};

function formatYears(years: number[]) {
  return [...years].sort((a, b) => a - b).join(', ');
}

function SinanExplorer() {
  const [query, setQuery] = useQueryStates(searchParams);
  const variables = useSinanVariables();
  const data = useSinanData();
  const map = useIncidenceMap();
  const evolution = useSinanMonthlyEvolution();
  const { key: evolutionRunKey, run: runEvolution } = evolution;

  // A evolução mensal é calculada sozinha ao fim de cada consulta com casos (uma vez por consulta),
  // para o gráfico já estar pronto ao abrir a aba Gráficos.
  useEffect(() => {
    if (data.loading || !data.params || !data.data?.length) return;
    if (evolutionRunKey === evolutionKey(data.params)) return;
    void runEvolution(data.params);
  }, [data.loading, data.params, data.data, evolutionRunKey, runEvolution]);
  const geoName = useGeoNames(data.params?.states?.[0]);

  /** Acrescenta o nome do município (ou da UF) ao lado do código, na tabela e no CSV. */
  const tableRows = useMemo(
    () =>
      data.data?.map(({ geo_code, ...rest }) => ({
        [data.params?.states ? 'Município' : 'UF']: geoName(geo_code),
        geo_code,
        ...rest,
      })),
    [data.data, data.params, geoName]
  );

  const [advanced, setAdvanced] = useState<AdvancedFiltersState>(EMPTY_ADVANCED_FILTERS);
  const [mapSettings, setMapSettings] = useState<SinanMapSettings>(DEFAULT_MAP_SETTINGS);

  const diseases = variables.data?.variables;
  const disease = query.agravo ?? '';
  const diseaseName = (code?: string) =>
    diseases?.find((item) => item.code === code)?.name ?? code ?? '';

  const filters = useMemo(() => buildSinanFilters(advanced, query.anos), [advanced, query.anos]);
  const activeFilters = countActiveFilters(filters);
  const isBrazil = query.uf === BRAZIL.code;

  function handleSubmit() {
    data.run({
      disease_code: disease,
      years: query.anos,
      states: isBrazil ? undefined : [query.uf],
      filters: activeFilters ? filters : undefined,
    });
    void setQuery({ aba: 'tabela' });
  }

  function handleGenerateMap() {
    const { style } = mapSettings;
    map.run({
      state: query.uf,
      years: query.anos,
      disease_code: disease,
      map_type: mapSettings.mapType,
      denominator: mapSettings.denominator,
      filters: activeFilters ? filters : undefined,
      br_level: isBrazil ? mapSettings.brLevel : undefined,
      ...style,
      legend_label: style.legend_label.trim() || undefined,
    });
  }

  const canGenerateMap =
    Boolean(disease) &&
    query.anos.length > 0 &&
    (mapSettings.mapType === 'total_cases' ||
      (Number.isFinite(mapSettings.denominator) && mapSettings.denominator > 0));

  const mapCaption = map.params
    ? `${INCIDENCE_METRICS.find((item) => item.value === map.params?.map_type)?.label} de ${diseaseName(
        map.params.disease_code
      )} — ${getUfName(map.params.state)} (${formatYears(map.params.years)})`
    : undefined;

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
          onUfChange={(uf) => void setQuery({ uf })}
          advanced={advanced}
          onAdvancedChange={setAdvanced}
          activeFilters={activeFilters}
          onClearAdvanced={() => setAdvanced(EMPTY_ADVANCED_FILTERS)}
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
            idleDescription="Escolha o agravo, os anos e o estado nos filtros. Os filtros avançados são opcionais."
            loadingTitle="Consultando o SINAN..."
            loadingDescription="O primeiro acesso a um agravo/ano baixa os arquivos do DATASUS e pode levar alguns minutos."
          >
            {data.data && data.params && (
              <div className="stack">
                <ResultSummary
                  items={[
                    { label: 'Agravo', value: diseaseName(data.params.disease_code) },
                    { label: 'Anos', value: formatYears(data.params.years) },
                    {
                      label: 'Estado',
                      value: data.params.states ? getUfName(data.params.states[0]) : 'Brasil',
                    },
                    { label: 'Registros', value: data.data.length.toLocaleString('pt-BR') },
                    ...(data.params.filters
                      ? [
                          {
                            label: 'Filtros avançados',
                            value: String(countActiveFilters(data.params.filters)),
                          },
                        ]
                      : []),
                  ]}
                />
                <DataTable
                  rows={tableRows ?? []}
                  exportName={`sinan-${data.params.disease_code}-${data.params.states?.[0] ?? 'BR'}-${data.params.years.join('-')}`}
                />
              </div>
            )}
          </ResultPanel>
        }
        charts={
          <SinanCharts
            rows={data.loading ? undefined : data.data}
            params={data.loading ? null : data.params}
            geoName={geoName}
            evolution={evolution}
          />
        }
        map={
          <MapPanel
            onGenerate={handleGenerateMap}
            canGenerate={canGenerateMap}
            disabledReason={
              !disease || query.anos.length === 0
                ? 'Escolha o agravo e os anos nos filtros.'
                : 'Informe uma base populacional maior que zero.'
            }
            idle={map.idle}
            loading={map.loading}
            error={map.error}
            onRetry={map.retry}
            image={map.data}
            caption={mapCaption}
            options={
              <SinanMapOptions isBrazil={isBrazil} value={mapSettings} onChange={setMapSettings} />
            }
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
        title="SINAN · Agravos de notificação"
        description="Casos notificados e taxa de incidência por município, com filtros por período, perfil do paciente e evolução."
      />
      <Suspense>
        <SinanExplorer />
      </Suspense>
    </section>
  );
}
