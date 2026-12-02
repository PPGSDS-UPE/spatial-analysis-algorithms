'use client';

import { formatInteger } from './palette';

type TooltipEntry = {
  name?: string | number;
  value?: unknown;
  color?: string;
  dataKey?: string | number;
};

type ChartTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
  /** Nome amigável de cada série, pela dataKey. */
  seriesLabels?: Record<string, string>;
};

/** Tooltip dos gráficos com tokens do DS (texto sempre em cor de texto, nunca da série). */
export function ChartTooltip({ active, label, payload, seriesLabels = {} }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tooltip">
      {label !== undefined && <p className="chart-tooltip__title">{label}</p>}
      {payload.map((entry) => (
        <div key={String(entry.dataKey)} className="chart-tooltip__row">
          {/* A cor vem da série (dado), por isso é aplicada inline. */}
          <span className="chart-swatch" style={{ background: entry.color }} aria-hidden="true" />
          <span>{seriesLabels[String(entry.dataKey)] ?? entry.name}:</span>
          <strong>{formatInteger(entry.value)}</strong>
        </div>
      ))}
    </div>
  );
}
