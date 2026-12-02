'use client';

import { Button, Icon, TextLink, Typography } from '@uigovpe/components';
import { DataTable } from '@/components/data-table/DataTable';
import { ResultSummary } from '@/components/explorer/ResultSummary';
import { useAppToast } from '@/components/feedback/ToastProvider';
import type { SidraQueryParams, SidraQueryResult } from '@/types/sidra';

type SidraResultsProps = {
  params: SidraQueryParams;
  result: SidraQueryResult;
  tableName?: string;
};

const PERIOD_LABELS: Record<string, string> = { last: 'Mais recente', all: 'Todos' };

export function SidraResults({ params, result, tableName }: SidraResultsProps) {
  const toast = useAppToast();
  const count = result.count ?? result.data.length;

  async function copyApiUrl() {
    if (!result.api_url) return;
    try {
      await navigator.clipboard.writeText(result.api_url);
      toast.success('URL copiada');
    } catch {
      toast.error('Não foi possível copiar a URL');
    }
  }

  return (
    <div className="stack">
      <div className="stack">
        <Typography variant="h5">
          Tabela {params.table_code}
          {tableName && ` · ${tableName}`}
        </Typography>
        <ResultSummary
          items={[
            { label: 'Registros', value: count.toLocaleString('pt-BR') },
            { label: 'Nível', value: params.territorial_level },
            { label: 'Território', value: params.ibge_territorial_code ?? 'all' },
            { label: 'Período', value: PERIOD_LABELS[params.period] ?? params.period },
          ]}
        />
        <div className="row">
          {result.source_url && <TextLink href={result.source_url}>Ver no site do IBGE</TextLink>}
          {result.api_url && <TextLink href={result.api_url}>JSON original da API</TextLink>}
        </div>
      </div>

      {result.api_url && (
        <details>
          <summary className="details-toggle">URL da requisição ao SIDRA</summary>
          <div className="code-box">
            <code>{result.api_url}</code>
            <Button
              type="button"
              icon={<Icon icon="content_copy" />}
              text
              aria-label="Copiar URL"
              onClick={copyApiUrl}
            />
          </div>
        </details>
      )}

      <DataTable
        rows={result.data}
        exportName={`sidra-${params.table_code}`}
        caption={`Dados da tabela ${params.table_code} do SIDRA`}
      />
    </div>
  );
}
