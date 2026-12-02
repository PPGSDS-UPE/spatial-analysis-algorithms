'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { GroupBarChart } from '@/components/charts/GroupBarChart';
import { RankingChart } from '@/components/charts/RankingChart';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { SelectField } from '@/components/fields/SelectField';
import { usePrevalenceChart } from '@/hooks/usePrevalence';
import { countDemographicFilters } from '@/lib/cases/filters';
import { CHART_VARIABLES, PREVALENCE_METRICS } from '@/lib/constants/case-filters';
import type { ChartVariable, PrevalenceMetric, PrevalenceParams } from '@/types/cases';
import type { DataRecord } from '@/types/pysus';

type CaseChartsProps = {
  /** Linhas da última consulta (aba Tabela), para o ranking de municípios. */
  rows?: DataRecord[];
  geoName: (code: unknown) => string;
  /** Parâmetros atuais dos filtros para o gráfico de grupos; nulo quando ainda não dá para gerar. */
  request: PrevalenceParams | null;
  disabledReason: string;
  caption: string;
};

const RANKING_LIMIT = 15;
const integer = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function ChartSection({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="surface surface--padded" aria-label={title}>
      <div className="surface-heading">
        <Typography variant="h5">{title}</Typography>
        <Typography variant="p" size="sm" className="supporting-text">
          {description}
        </Typography>
      </div>
      {children}
    </section>
  );
}

export function CaseCharts({ rows, geoName, request, disabledReason, caption }: CaseChartsProps) {
  const chart = usePrevalenceChart();
  const [metric, setMetric] = useState<PrevalenceMetric>('total_cases');
  // Legenda fixada no clique: mudar os filtros depois não altera o gráfico já gerado.
  const [chartCaption, setChartCaption] = useState('');
  const metricLabel = PREVALENCE_METRICS.find((item) => item.value === metric)?.label ?? '';
  const format = (value: number) => (metric === 'total_cases' ? integer : decimal).format(value);

  const ranking = (rows ?? []).map((row) => ({
    name: geoName(row.geo_code),
    value: Number(row.total_cases) || 0,
  }));

  const series = chart.data?.series ?? {};
  const variables = Object.keys(series) as ChartVariable[];
  const chartedDemographics = chart.params ? countDemographicFilters(chart.params) : 0;

  return (
    <div className="stack">
      <ChartSection
        title="Comparação entre grupos"
        description="Compara os valores marcados em Cor/raça, Sexo, Faixa etária e Escolaridade nos filtros de casos, com o estado, o ano e o agravo escolhidos."
      >
        <div className="stack">
          <div className="form-grid">
            <SelectField
              id="cases-chart-metric"
              label="Métrica"
              value={metric}
              onChange={(next) => setMetric(next as PrevalenceMetric)}
              options={PREVALENCE_METRICS}
            />
          </div>
          <div className="row">
            <Button
              type="button"
              label={chart.loading ? 'Gerando gráficos...' : 'Gerar gráficos'}
              icon={<Icon icon="bar_chart" />}
              loading={chart.loading}
              disabled={!request}
              onClick={() => {
                if (!request) return;
                setChartCaption(caption);
                chart.run(request);
              }}
            />
            {!request && (
              <Typography variant="span" size="sm" className="supporting-text">
                {disabledReason}
              </Typography>
            )}
          </div>
          <ResultPanel
            idle={chart.idle}
            loading={chart.loading}
            error={chart.error}
            onRetry={chart.retry}
            idleIcon="bar_chart"
            idleTitle="Nenhum gráfico gerado ainda"
            idleDescription="Marque ao menos um valor nos filtros de paciente e clique em “Gerar gráficos”."
            loadingTitle="Gerando gráficos..."
            loadingDescription="A API conta os casos de cada grupo; o primeiro acesso a um agravo/ano baixa os arquivos do DATASUS."
            errorFallback="Não foi possível gerar os gráficos."
          >
            {chart.data && (
              <div className="stack">
                <div className="metric-grid">
                  <div className="metric-card">
                    <Typography variant="span" size="sm" className="supporting-text">
                      {metricLabel} (todos os filtros)
                    </Typography>
                    <span className="metric-card__value">{format(chart.data[metric])}</span>
                  </div>
                  <div className="metric-card">
                    <Typography variant="span" size="sm" className="supporting-text">
                      População (denominador)
                    </Typography>
                    <span className="metric-card__value">
                      {integer.format(chart.data.population)}
                    </span>
                  </div>
                </div>
                {variables.length === 0 || chartedDemographics === 0 ? (
                  <EmptyState
                    icon="filter_alt"
                    title="Nenhum grupo para comparar"
                    description="Marque ao menos um valor em Cor/raça, Sexo, Faixa etária ou Escolaridade nos filtros de casos e gere de novo."
                  />
                ) : (
                  variables.map((variable) => {
                    const { title, labels } = CHART_VARIABLES[variable];
                    const items = (series[variable] ?? []).map((item) => ({
                      name: labels.get(item.category) ?? item.category,
                      value: item[metric],
                    }));
                    return (
                      <div key={variable} className="stack">
                        <Typography variant="p" fontWeight="medium">
                          {metricLabel} por {title.toLowerCase()}
                        </Typography>
                        <GroupBarChart items={items} valueLabel={metricLabel} format={format} />
                      </div>
                    );
                  })
                )}
                <Typography variant="p" size="sm" className="supporting-text">
                  {chartCaption}
                  {metric !== 'total_cases' &&
                    ' — Denominador: população total do estado ou dos municípios do filtro; os demais filtros restringem os casos de cada grupo.'}
                </Typography>
              </div>
            )}
          </ResultPanel>
        </div>
      </ChartSection>

      <ChartSection
        title="Municípios com mais casos"
        description={
          !rows
            ? 'Usa o resultado da última consulta (botão “Consultar dados”).'
            : ranking.length > RANKING_LIMIT
              ? `Os ${RANKING_LIMIT} maiores de ${integer.format(ranking.length)}. A lista completa está na aba Tabela.`
              : `${integer.format(ranking.length)} com casos na última consulta.`
        }
      >
        {rows && ranking.length > 0 ? (
          <RankingChart items={ranking} valueLabel="Casos" limit={RANKING_LIMIT} />
        ) : (
          <EmptyState
            icon="bar_chart"
            title={rows ? 'Nenhum caso para exibir' : 'Consulte os dados primeiro'}
            description={
              rows
                ? 'A última consulta não retornou casos. Ajuste os filtros e consulte novamente.'
                : 'O ranking usa o agravo, os anos, o estado e os filtros da última consulta.'
            }
          />
        )}
      </ChartSection>
    </div>
  );
}
