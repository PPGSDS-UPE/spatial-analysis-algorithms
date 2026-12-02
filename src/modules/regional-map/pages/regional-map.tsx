'use client';

import { Button, Checkbox, Icon, InputSwitch } from '@uigovpe/components';
import { useState } from 'react';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { FilterPanel } from '@/components/explorer/FilterPanel';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { UfCombobox } from '@/components/fields/UfCombobox';
import { PageHeader } from '@/components/layout/PageHeader';
import { MapViewer } from '@/components/map/MapViewer';
import { DEFAULT_UF, getUfName } from '@/lib/constants/geo';
import type { RegionalLayersMapParams } from '@/types/maps';
import { useRegionalLayersMap } from '../hooks/useRegionalLayersMap';

/** A malha regional usada pela API é a de 2020. */
const LAYERS_YEAR = 2020;

type LayerKey = 'show_municipalities' | 'show_immediate' | 'show_intermediate';

const LAYERS: Array<{ key: LayerKey; label: string }> = [
  { key: 'show_municipalities', label: 'Municípios' },
  { key: 'show_immediate', label: 'Regiões imediatas' },
  { key: 'show_intermediate', label: 'Regiões intermediárias' },
];

function buildCaption(params: RegionalLayersMapParams) {
  const selected = LAYERS.filter((layer) => params[layer.key]).map((layer) => layer.label);
  const ufName = getUfName(params.state);
  return selected.length
    ? `${selected.join(', ')} — ${ufName} (${params.year})`
    : `Contorno de ${ufName} (${params.year})`;
}

export default function RegionalMapPage() {
  const [form, setForm] = useState<RegionalLayersMapParams>({
    state: DEFAULT_UF,
    year: LAYERS_YEAR,
    show_municipalities: true,
    show_immediate: false,
    show_intermediate: false,
    use_zoom: true,
  });
  const map = useRegionalLayersMap();

  return (
    <section className="page" aria-label="Camadas regionais">
      <PageHeader
        title="Camadas regionais"
        description="Gere um mapa com as divisões geográficas de um estado segundo o IBGE."
      />
      <ExplorerLayout
        filters={
          <FilterPanel
            onSubmit={() => map.run({ ...form })}
            footer={
              <Button
                type="submit"
                label={map.loading ? 'Gerando mapa...' : 'Gerar mapa'}
                icon={<Icon icon="map" />}
                loading={map.loading}
              />
            }
          >
            <UfCombobox
              id="regional-uf"
              value={form.state}
              onChange={(state) => setForm((current) => ({ ...current, state }))}
            />

            <fieldset className="field-group">
              <legend className="field-group__legend">Camadas</legend>
              {LAYERS.map((layer) => (
                <Checkbox
                  key={layer.key}
                  inputId={`layer-${layer.key}`}
                  label={layer.label}
                  checked={form[layer.key]}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, [layer.key]: event.checked === true }))
                  }
                />
              ))}
            </fieldset>

            <InputSwitch
              inputId="regional-zoom"
              label="Aproximar no estado"
              supportText="Desligado, mostra o estado dentro do Brasil."
              checked={form.use_zoom}
              onChange={(event) => setForm((current) => ({ ...current, use_zoom: event.value }))}
            />
          </FilterPanel>
        }
      >
        <div className="surface surface--padded">
          <ResultPanel
            idle={map.idle}
            loading={map.loading}
            error={map.error}
            onRetry={map.retry}
            idleIcon="layers"
            idleTitle="Nenhum mapa gerado ainda"
            idleDescription="Escolha o estado e as camadas nos filtros e clique em “Gerar mapa”."
            loadingTitle="Gerando mapa..."
            loadingDescription="Isso pode levar alguns segundos."
            errorFallback="Não foi possível gerar o mapa."
          >
            {map.data && map.params && (
              <MapViewer image={map.data} caption={buildCaption(map.params)} />
            )}
          </ResultPanel>
        </div>
      </ExplorerLayout>
    </section>
  );
}
