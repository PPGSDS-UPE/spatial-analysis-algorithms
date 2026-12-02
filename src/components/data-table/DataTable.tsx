'use client';

import { Button, Column, Icon, InputText, Table, Typography } from '@uigovpe/components';
import { useMemo, useState } from 'react';
import { collectColumnKeys, downloadBlob, formatCell, humanizeKey, toCsv } from './format';

type Row = Record<string, unknown>;

type DataTableProps = {
  rows: Row[];
  /** Nome do arquivo CSV exportado (sem extensão). */
  exportName: string;
  /** Usado no rótulo acessível da tabela e da busca. */
  caption?: string;
  columnLabels?: Record<string, string>;
  pageSize?: number;
};

function normalize(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Tabela genérica com colunas dinâmicas, busca, ordenação, paginação e exportação CSV. */
export function DataTable({
  rows,
  exportName,
  caption = 'Resultados',
  columnLabels = {},
  pageSize = 25,
}: DataTableProps) {
  const [search, setSearch] = useState('');
  const columnKeys = useMemo(() => collectColumnKeys(rows), [rows]);

  const filteredRows = useMemo(() => {
    const term = normalize(search.trim());
    if (!term) return rows;
    return rows.filter((row) =>
      columnKeys.some((key) => normalize(String(row[key] ?? '')).includes(term))
    );
  }, [rows, columnKeys, search]);

  function handleExport() {
    const blob = new Blob([toCsv(filteredRows, columnKeys)], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, `${exportName}.csv`);
  }

  return (
    <div className="stack">
      <div className="data-table-toolbar">
        <div className="data-table-toolbar__search">
          <InputText
            className="form-control"
            inputId={`${exportName}-search`}
            label="Buscar na tabela"
            placeholder="Digite para filtrar"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button
          type="button"
          label="Exportar CSV"
          icon={<Icon icon="download" />}
          outlined
          onClick={handleExport}
        />
      </div>

      <div className="data-surface">
        <Table
          value={filteredRows}
          paginator={filteredRows.length > pageSize}
          rows={pageSize}
          removableSort
          stripedRows
          emptyMessage="Nenhum registro corresponde à busca."
          pt={{ table: { 'aria-label': caption } }}
        >
          {columnKeys.map((key) => {
            const isNumeric = typeof rows[0]?.[key] === 'number';
            return (
              <Column
                key={key}
                field={key}
                header={columnLabels[key] ?? humanizeKey(key)}
                sortable
                bodyClassName={isNumeric ? 'numeric-cell' : undefined}
                body={(row: Row) => formatCell(row[key])}
              />
            );
          })}
        </Table>
      </div>

      <Typography variant="p" size="sm" className="supporting-text">
        {filteredRows.length.toLocaleString('pt-BR')} registro{filteredRows.length === 1 ? '' : 's'}
        {search && ` de ${rows.length.toLocaleString('pt-BR')}`}
      </Typography>
    </div>
  );
}
