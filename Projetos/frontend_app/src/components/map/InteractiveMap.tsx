'use client';

import { Typography } from '@uigovpe/components';
import type { MouseEvent } from 'react';
import { useMemo, useState } from 'react';
import type { MunicipalityFeature, PrevalenceMetric } from '@/types/cases';
import type { Bounds } from './choropleth';
import { classBreaks, colorFor, createProjection, geometryPath, legendItems } from './choropleth';

type InteractiveMapProps = {
  features: MunicipalityFeature[];
  bounds: Bounds;
  metric: PrevalenceMetric;
  metricLabel: string;
  caption: string;
};

const VIEW_WIDTH = 1000;

const integer = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type Hover = { feature: MunicipalityFeature; x: number; y: number };

/** Mapa coroplético em SVG: passe o mouse (ou toque) em um município para ver casos, taxa e população. */
export function InteractiveMap({
  features,
  bounds,
  metric,
  metricLabel,
  caption,
}: InteractiveMapProps) {
  const [hover, setHover] = useState<Hover | null>(null);
  const isCount = metric === 'total_cases';
  const format = (value: number) => (isCount ? integer : decimal).format(value);

  const shapes = useMemo(() => {
    const { project, height } = createProjection(bounds, VIEW_WIDTH);
    const breaks = classBreaks(features.map((feature) => feature.properties[metric] ?? 0));
    return {
      height,
      breaks,
      paths: features.map((feature) => ({
        feature,
        d: geometryPath(feature.geometry, project),
        fill: colorFor(feature.properties[metric] ?? 0, breaks),
      })),
    };
  }, [features, bounds, metric]);

  const legend = legendItems(shapes.breaks, format, isCount);

  function track(event: MouseEvent<SVGPathElement>, feature: MunicipalityFeature) {
    const box = event.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
    if (!box) return;
    setHover({ feature, x: event.clientX - box.left, y: event.clientY - box.top });
  }

  return (
    <figure className="map-figure">
      <figcaption>
        <Typography variant="p" fontWeight="medium">
          {caption}
        </Typography>
      </figcaption>
      <div className="interactive-map" onMouseLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${shapes.height.toFixed(0)}`}
          role="img"
          aria-label={caption}
          className="interactive-map__svg"
        >
          {shapes.paths.map(({ feature, d, fill }) => (
            <path
              key={feature.properties.code_muni}
              d={d}
              fill={fill}
              className="interactive-map__area"
              onMouseMove={(event) => track(event, feature)}
              onClick={(event) => track(event, feature)}
            >
              <title>{feature.properties.name_muni}</title>
            </path>
          ))}
        </svg>
        {hover && (
          <div className="interactive-map__tooltip" style={{ left: hover.x, top: hover.y }}>
            <strong>{hover.feature.properties.name_muni}</strong>
            <span>Casos: {integer.format(hover.feature.properties.total_cases)}</span>
            <span>
              Taxa: {decimal.format(hover.feature.properties.prevalence_per_100000)} por 100 mil
              hab.
            </span>
            <span>População: {integer.format(hover.feature.properties.population)}</span>
          </div>
        )}
      </div>
      <div className="map-legend" aria-label={`Legenda: ${metricLabel}`}>
        <Typography variant="span" size="sm" fontWeight="medium">
          {metricLabel}:
        </Typography>
        {legend.map((item) => (
          <span key={item.label} className="map-legend__item">
            {/* Cor da classe (dado), aplicada inline. */}
            <span
              className="map-legend__swatch"
              style={{ background: item.color }}
              aria-hidden="true"
            />
            {item.label}
          </span>
        ))}
      </div>
    </figure>
  );
}
