const numberFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

export function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return numberFormatter.format(value);
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** Nomes amigáveis para as colunas que a API devolve em inglês. */
const COLUMN_LABELS: Record<string, string> = {
  geo_code: 'Município (código)',
  geo_key: 'Município (código)',
  municipality_code: 'Município (código)',
  total_cases: 'Total de casos',
  total_deaths: 'Total de óbitos',
  value: 'Valor',
  state_id: 'UF (código)',
  state_name: 'UF',
  municipality_id: 'Município (código)',
  municipality_name: 'Município',
  variable_name: 'Variável',
  year: 'Ano',
};

export function humanizeKey(key: string): string {
  const known = COLUMN_LABELS[key.toLowerCase()];
  if (known) return known;
  const text = key.replace(/[_-]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Une as chaves das primeiras linhas, preservando a ordem em que aparecem. */
export function collectColumnKeys(rows: Array<Record<string, unknown>>, sample = 50): string[] {
  const keys = new Set<string>();
  rows.slice(0, sample).forEach((row) => Object.keys(row).forEach((key) => keys.add(key)));
  return [...keys];
}

function escapeCsv(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV com `;` e BOM, que abre corretamente no Excel em português. */
export function toCsv(rows: Array<Record<string, unknown>>, columns: string[]): string {
  const header = columns.map(escapeCsv).join(';');
  const body = rows.map((row) => columns.map((key) => escapeCsv(row[key])).join(';'));
  return `﻿${[header, ...body].join('\r\n')}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
