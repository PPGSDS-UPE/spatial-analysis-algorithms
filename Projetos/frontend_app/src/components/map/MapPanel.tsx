'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { MapViewer } from './MapViewer';

type MapPanelProps = {
  /** Opções específicas do mapa (métrica, cores, legenda...). */
  options: ReactNode;
  onGenerate: () => void;
  canGenerate?: boolean;
  disabledReason?: string;
  idle: boolean;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  image?: Blob;
  caption?: string;
};

export function MapPanel({
  options,
  onGenerate,
  canGenerate = true,
  disabledReason,
  idle,
  loading,
  error,
  onRetry,
  image,
  caption = 'Mapa',
}: MapPanelProps) {
  return (
    <div className="stack">
      <div className="surface surface--padded">
        <div className="surface-heading">
          <Typography variant="h5">Opções do mapa</Typography>
          <Typography variant="p" size="sm" className="supporting-text">
            Usa o sistema, os anos e o estado escolhidos nos filtros.
          </Typography>
        </div>
        <div className="stack">
          {options}
          <div className="row">
            <Button
              type="button"
              label={loading ? 'Gerando mapa...' : 'Gerar mapa'}
              icon={<Icon icon="map" />}
              loading={loading}
              disabled={!canGenerate}
              onClick={onGenerate}
            />
            {!canGenerate && disabledReason && (
              <Typography variant="span" size="sm" className="supporting-text">
                {disabledReason}
              </Typography>
            )}
          </div>
        </div>
      </div>

      <div className="surface surface--padded">
        <ResultPanel
          idle={idle}
          loading={loading}
          error={error}
          onRetry={onRetry}
          idleIcon="map"
          idleTitle="Nenhum mapa gerado ainda"
          idleDescription="Ajuste as opções acima e clique em “Gerar mapa”."
          loadingTitle="Gerando mapa..."
          loadingDescription="A API baixa os dados do DATASUS e desenha o mapa; pode levar de alguns segundos a poucos minutos."
          errorFallback="Não foi possível gerar o mapa."
        >
          {image && <MapViewer image={image} caption={caption} />}
        </ResultPanel>
      </div>
    </div>
  );
}
