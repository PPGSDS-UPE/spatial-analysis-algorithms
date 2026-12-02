'use client';

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { formatInteger, PRIMARY_SERIES } from './palette';

export type RankingItem = { name: string; value: number };

type RankingChartProps = {
  items: RankingItem[];
  /** Nome da medida, usado no tooltip (ex.: "Casos"). */
  valueLabel: string;
  limit?: number;
};

const ROW_HEIGHT = 30;

/** Barras horizontais ordenadas: os N maiores valores, com o número ao fim de cada barra. */
export function RankingChart({ items, valueLabel, limit = 15 }: RankingChartProps) {
  const data = [...items].sort((a, b) => b.value - a.value).slice(0, limit);

  return (
    <div
      className="chart-frame"
      role="img"
      aria-label={`${valueLabel} por localidade: ${data
        .slice(0, 5)
        .map((item) => `${item.name} ${formatInteger(item.value)}`)
        .join(', ')}`}
    >
      <ResponsiveContainer width="100%" height={data.length * ROW_HEIGHT + 16}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 48, top: 4, bottom: 4 }}>
          <XAxis type="number" dataKey="value" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={170}
            tickLine={false}
            axisLine={false}
            interval={0}
            tickFormatter={(name: string) => (name.length > 24 ? `${name.slice(0, 23)}…` : name)}
          />
          <Tooltip cursor={false} content={<ChartTooltip seriesLabels={{ value: valueLabel }} />} />
          <Bar
            dataKey="value"
            fill={PRIMARY_SERIES}
            radius={[0, 4, 4, 0]}
            barSize={18}
            isAnimationActive={false}
          >
            <LabelList dataKey="value" position="right" fontSize={12} formatter={formatInteger} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
