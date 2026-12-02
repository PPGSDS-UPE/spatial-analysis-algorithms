'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRIMARY_SERIES } from './palette';

export type GroupBarItem = { name: string; value: number };

type GroupBarChartProps = {
  items: GroupBarItem[];
  /** Nome da medida (ex.: "Total de casos"). */
  valueLabel: string;
  format: (value: number) => string;
};

type GroupTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ value?: unknown }>;
  valueLabel: string;
  format: (value: number) => string;
  total: number;
};

function GroupTooltip({ active, label, payload, valueLabel, format, total }: GroupTooltipProps) {
  if (!active || !payload?.length) return null;
  const value = Number(payload[0].value) || 0;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__title">{label}</p>
      <div className="chart-tooltip__row">
        <span>{valueLabel}:</span>
        <strong>{format(value)}</strong>
      </div>
      {total > 0 && (
        <div className="chart-tooltip__row">
          <span>Percentual:</span>
          <strong>
            {((value / total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
          </strong>
        </div>
      )}
    </div>
  );
}

/** Barras verticais na ordem das categorias, com o valor e o percentual no tooltip. */
export function GroupBarChart({ items, valueLabel, format }: GroupBarChartProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div
      className="chart-frame"
      role="img"
      aria-label={`${valueLabel}: ${items.map((item) => `${item.name} ${format(item.value)}`).join(', ')}`}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={items} margin={{ left: 0, right: 8, top: 24, bottom: 4 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="name" tickLine={false} interval={0} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(v: number) => format(v)}
          />
          <Tooltip
            cursor={false}
            content={<GroupTooltip valueLabel={valueLabel} format={format} total={total} />}
          />
          <Bar
            dataKey="value"
            fill={PRIMARY_SERIES}
            radius={[4, 4, 0, 0]}
            maxBarSize={56}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="value"
              position="top"
              fontSize={12}
              formatter={(value: unknown) => format(Number(value) || 0)}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
