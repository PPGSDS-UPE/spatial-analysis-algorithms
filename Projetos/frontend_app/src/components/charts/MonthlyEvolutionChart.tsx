'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { categoricalColor, formatInteger, PRIMARY_SERIES } from './palette';

export const MONTH_LABELS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

type MonthlyEvolutionChartProps = {
  /** Uma série por ano: 12 valores (undefined = mês ainda não carregado). */
  series: Array<{ year: number; values: Array<number | undefined> }>;
  valueLabel: string;
};

/** Linhas por mês, uma por ano, no mesmo eixo. */
export function MonthlyEvolutionChart({ series, valueLabel }: MonthlyEvolutionChartProps) {
  const multiple = series.length > 1;
  const labels = Object.fromEntries(
    series.map((item) => [`y${item.year}`, multiple ? String(item.year) : valueLabel])
  );
  const data = MONTH_LABELS.map((month, monthIndex) => ({
    month,
    ...Object.fromEntries(series.map((item) => [`y${item.year}`, item.values[monthIndex]])),
  }));

  return (
    <div className="chart-frame" role="img" aria-label={`${valueLabel} por mês`}>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ left: 4, right: 16, top: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            allowDecimals={false}
            tickFormatter={formatInteger}
          />
          <Tooltip content={<ChartTooltip seriesLabels={labels} />} />
          {multiple && <Legend formatter={(key: string) => labels[key] ?? key} />}
          {series.map((item, index) => (
            <Line
              key={item.year}
              dataKey={`y${item.year}`}
              name={labels[`y${item.year}`]}
              type="linear"
              stroke={multiple ? categoricalColor(index) : PRIMARY_SERIES}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
