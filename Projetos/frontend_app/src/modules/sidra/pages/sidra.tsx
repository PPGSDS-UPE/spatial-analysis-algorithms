'use client';

import { parseAsString, useQueryState } from 'nuqs';
import { Suspense } from 'react';
import { ExplorerLayout } from '@/components/explorer/ExplorerLayout';
import { ResultPanel } from '@/components/explorer/ResultPanel';
import { PageHeader } from '@/components/layout/PageHeader';
import { SidraFilters } from '../components/SidraFilters';
import { SidraResults } from '../components/SidraResults';
import { useSidraMetadata, useSidraQuery, useSidraTables } from '../hooks/useSidra';

function SidraExplorer() {
  const [tableId, setTableId] = useQueryState('tabela', parseAsString);
  const tables = useSidraTables();
  const metadata = useSidraMetadata(tableId);
  const query = useSidraQuery();

  const tableName =
    metadata.data?.tabela_nome ?? tables.data?.find((table) => table.id === tableId)?.name;

  return (
    <ExplorerLayout
      filters={
        <SidraFilters
          tables={tables.data}
          tablesLoading={tables.isPending}
          tablesError={tables.error}
          tableId={tableId}
          onTableChange={(next) => {
            void setTableId(next);
            query.reset();
          }}
          metadata={metadata.data}
          metadataLoading={metadata.isFetching}
          metadataError={metadata.error}
          submitting={query.loading}
          onSubmit={query.run}
        />
      }
    >
      <div className="surface surface--padded">
        <ResultPanel
          idle={query.idle}
          loading={query.loading}
          error={query.error}
          isEmpty={!query.data?.data?.length}
          onRetry={query.retry}
          idleIcon="table_chart"
          idleTitle={tableId ? 'Defina os parâmetros e consulte' : 'Escolha uma tabela'}
          idleDescription={
            tableId
              ? 'Ajuste nível, território, variáveis e período nos filtros.'
              : 'Busque uma tabela do SIDRA pelo código ou pelo nome para começar.'
          }
          loadingTitle="Consultando o SIDRA..."
          loadingDescription="Tabelas grandes podem levar alguns segundos."
        >
          {query.data && query.params && (
            <SidraResults params={query.params} result={query.data} tableName={tableName} />
          )}
        </ResultPanel>
      </div>
    </ExplorerLayout>
  );
}

export default function SidraPage() {
  return (
    <section className="page" aria-label="SIDRA">
      <PageHeader
        title="SIDRA · IBGE"
        description="Consulte qualquer tabela do Sistema IBGE de Recuperação Automática e exporte os dados."
      />
      <Suspense>
        <SidraExplorer />
      </Suspense>
    </section>
  );
}
