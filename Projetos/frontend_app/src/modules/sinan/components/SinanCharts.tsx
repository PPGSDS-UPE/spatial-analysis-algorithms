'use client';

import { Typography } from '@uigovpe/components';
import { MonthlyEvolutionChart } from '@/components/charts/MonthlyEvolutionChart';
import { RankingChart } from '@/components/charts/RankingChart';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { getErrorMessage } from '@/lib/api/errors';
import type { DataRecord } from '@/types/pysus';
import type { SinanDataParams } from '@/types/sinan';
import { evolutionKey } from '../hooks/useSinanMonthlyEvolution';
import type { useSinanMonthlyEvolution } from '../hooks/useSinanMonthlyEvolution';
import { sumCases } from '../utils/monthly-evolution';

type SinanChartsProps = {
  rows?: DataRecord[];
  params: SinanDataParams | null;
  geoName: (code: unknown) => string;
  evolution: ReturnType<typeof useSinanMonthlyEvolution>;
};

const RANKING_LIMIT = 15;
const integer = (value: number) => value.toLocaleString('pt-BR');

function ChartSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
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

export function SinanCharts({ rows, params, geoName, evolution }: SinanChartsProps) {
  if (!params || !rows) {
    return (
      <div className="surface surface--padded">
        <EmptyState
          icon="bar_chart"
          title="Consulte os dados primeiro"
          description="Os gráficos usam o agravo, os anos, o estado e os filtros da última consulta."
        />
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="surface surface--padded">
        <EmptyState
          title="Nenhum caso para exibir"
          description="A última consulta não retornou casos. Ajuste os filtros e consulte novamente."
        />
      </div>
    );
  }

  const isBrazil = !params.states?.length;
  const ranking = rows.map((row) => ({
    name: geoName(row.geo_code),
    value: Number(row.total_cases) || 0,
  }));

  return (
    <div className="stack">
      <ChartSection
        title={`${isBrazil ? 'Estados' : 'Municípios'} com mais casos`}
        description={
          ranking.length > RANKING_LIMIT
            ? `Os ${RANKING_LIMIT} maiores de ${integer(ranking.length)}. A lista completa está na aba Tabela.`
            : `${integer(ranking.length)} com casos no período.`
        }
      >
        <RankingChart items={ranking} valueLabel="Casos" limit={RANKING_LIMIT} />
      </ChartSection>

      <EvolutionSection params={params} totalCases={sumCases(rows)} evolution={evolution} />
    </div>
  );
}

function EvolutionSection({
  params,
  totalCases,
  evolution,
}: {
  params: SinanDataParams;
  totalCases: number;
  evolution: SinanChartsProps['evolution'];
}) {
  const isCurrent = evolution.key === evolutionKey(params);
  const finished = isCurrent && !evolution.running && !evolution.error;
  const monthlyTotal = evolution.series.reduce(
    (total, item) => total + item.values.reduce<number>((sum, value) => sum + (value ?? 0), 0),
    0
  );

  return (
    <ChartSection
      title="Evolução mensal dos casos"
      description="Por mês de início dos sintomas, como nos boletins epidemiológicos."
    >
      {isCurrent && Boolean(evolution.error) ? (
        <ErrorState
          message={getErrorMessage(evolution.error, 'Não foi possível calcular a evolução.')}
          onRetry={() => evolution.run(params)}
        />
      ) : finished && evolution.series.length > 0 ? (
        <div className="stack">
          <MonthlyEvolutionChart series={evolution.series} valueLabel="Casos" />
          <Typography variant="p" size="sm" className="supporting-text">
            {integer(monthlyTotal)} de {integer(totalCases)} casos têm data de início dos sintomas
            dentro do período. Os demais têm data ausente ou de outro ano.
          </Typography>
        </div>
      ) : (
        <LoadingState
          title="Montando a evolução mensal..."
          description={
            evolution.total
              ? `${evolution.done} de ${evolution.total} meses consultados. O gráfico aparece quando todos chegarem.`
              : 'O gráfico aparece quando todos os meses forem consultados.'
          }
        />
      )}
    </ChartSection>
  );
}
