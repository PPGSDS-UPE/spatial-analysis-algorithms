'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import { useState } from 'react';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { RadioGroup } from '@/components/fields/RadioGroup';
import { SelectField } from '@/components/fields/SelectField';
import { InteractiveMap } from '@/components/map/InteractiveMap';
import { MapViewer } from '@/components/map/MapViewer';
import { usePrevalenceGeojson, usePrevalenceMapImage } from '@/hooks/usePrevalence';
import { countDemographicFilters } from '@/lib/cases/filters';
import { PREVALENCE_METRICS } from '@/lib/constants/case-filters';
import type { PrevalenceMetric, PrevalenceParams } from '@/types/cases';

type MapKind = 'interactive' | 'image';

const MAP_KINDS: Array<{ value: MapKind; label: string }> = [
  { value: 'interactive', label: 'Interativo (com tooltip)' },
  { value: 'image', label: 'Imagem (PNG)' },
];

type PrevalenceMapPanelProps = {
  idPrefix: string;
  /** Parâmetros atuais dos filtros; nulo quando ainda não dá para gerar o mapa. */
  request: PrevalenceParams | null;
  disabledReason: string;
  /** Legenda do mapa (agravo, estado, ano e filtros). */
  caption: (metricLabel: string) => string;
};

const integer = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Mapa de prevalência por município (casos ou taxa por 100 mil hab.), interativo ou em PNG. */
export function PrevalenceMapPanel({
  idPrefix,
  request,
  disabledReason,
  caption,
}: PrevalenceMapPanelProps) {
  const [metric, setMetric] = useState<PrevalenceMetric>('prevalence_per_100000');
  const [kind, setKind] = useState<MapKind>('interactive');
  const geojson = usePrevalenceGeojson();
  const image = usePrevalenceMapImage();
  const [shown, setShown] = useState<{
    kind: MapKind;
    metric: PrevalenceMetric;
    caption: string;
  } | null>(null);

  const metricLabel = (value: PrevalenceMetric) =>
    PREVALENCE_METRICS.find((item) => item.value === value)?.label ?? value;

  function generate() {
    if (!request) return;
    // A legenda é fixada no clique: mudar os filtros depois não altera o mapa já gerado.
    setShown({ kind, metric, caption: caption(metricLabel(metric)) });
    if (kind === 'interactive') geojson.run(request);
    else image.run({ ...request, metric });
  }

  const active = shown?.kind === 'image' ? image : geojson;
  const metadata = geojson.data?.metadata;
  const byMunicipality = Boolean(metadata?.filters?.municipalities?.length);
  const area = byMunicipality ? 'no(s) município(s)' : 'no estado';

  return (
    <div className="stack">
      <div className="surface surface--padded">
        <div className="surface-heading">
          <Typography variant="h5">Opções do mapa</Typography>
          <Typography variant="p" size="sm" className="supporting-text">
            Usa o agravo, o ano, o estado e os filtros de casos escolhidos nos filtros.
          </Typography>
        </div>
        <div className="stack">
          <div className="form-grid">
            <SelectField
              id={`${idPrefix}-map-metric`}
              label="Indicador"
              value={metric}
              onChange={(next) => setMetric(next as PrevalenceMetric)}
              options={PREVALENCE_METRICS}
            />
          </div>
          <RadioGroup
            name={`${idPrefix}-map-kind`}
            legend="Tipo de mapa"
            options={MAP_KINDS}
            value={kind}
            onChange={setKind}
          />
          <div className="row">
            <Button
              type="button"
              label={active.loading ? 'Gerando mapa...' : 'Gerar mapa'}
              icon={<Icon icon="map" />}
              loading={active.loading}
              disabled={!request}
              onClick={generate}
            />
            {!request && (
              <Typography variant="span" size="sm" className="supporting-text">
                {disabledReason}
              </Typography>
            )}
          </div>
        </div>
      </div>

      <div className="surface surface--padded">
        <ResultPanel
          idle={!shown}
          loading={active.loading}
          error={active.error}
          onRetry={active.retry}
          idleIcon="map"
          idleTitle="Nenhum mapa gerado ainda"
          idleDescription="Ajuste as opções acima e clique em “Gerar mapa”."
          loadingTitle="Gerando mapa..."
          loadingDescription="A API baixa os dados do DATASUS, a malha do IBGE e a população; pode levar de alguns segundos a poucos minutos."
          errorFallback="Não foi possível gerar o mapa."
        >
          {shown?.kind === 'interactive' && geojson.data && metadata && (
            <div className="stack">
              <div className="metric-grid">
                <div className="metric-card">
                  <Typography variant="span" size="sm" className="supporting-text">
                    Casos {area}
                  </Typography>
                  <span className="metric-card__value">{integer.format(metadata.total_cases)}</span>
                </div>
                <div className="metric-card">
                  <Typography variant="span" size="sm" className="supporting-text">
                    Taxa {area} (por 100 mil hab.)
                  </Typography>
                  <span className="metric-card__value">
                    {decimal.format(metadata.prevalence_per_100000)}
                  </span>
                </div>
                <div className="metric-card">
                  <Typography variant="span" size="sm" className="supporting-text">
                    População
                  </Typography>
                  <span className="metric-card__value">{integer.format(metadata.population)}</span>
                </div>
              </div>
              <InteractiveMap
                features={geojson.data.geojson.features}
                bounds={metadata.bounds}
                metric={shown.metric}
                metricLabel={metricLabel(shown.metric)}
                caption={shown.caption}
              />
              {countDemographicFilters(metadata.filters ?? {}) > 0 && (
                <Typography variant="p" size="sm" className="supporting-text">
                  Com filtros de paciente, a taxa usa a população total do município.
                </Typography>
              )}
            </div>
          )}
          {shown?.kind === 'image' && image.data && (
            <MapViewer image={image.data} caption={shown.caption} />
          )}
        </ResultPanel>
      </div>
    </div>
  );
}
