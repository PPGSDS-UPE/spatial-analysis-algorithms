/** Cor principal das séries únicas: azul primário do DS gov.br/PE. */
export const PRIMARY_SERIES = 'var(--color-surface-primary-default)';

/**
 * Paleta categórica validada para daltonismo (ordem fixa, nunca reciclada).
 * Cada série recebe sempre o mesmo slot pela sua identidade, não pelo ranking.
 */
export const CATEGORICAL_SERIES = [
  '#2a78d6',
  '#eb6834',
  '#1baf7a',
  '#eda100',
  '#e87ba4',
  '#008300',
  '#6250d6',
  '#e34948',
] as const;

export function categoricalColor(index: number) {
  return CATEGORICAL_SERIES[index % CATEGORICAL_SERIES.length];
}

const integer = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

export function formatInteger(value: unknown): string {
  return typeof value === 'number' ? integer.format(value) : String(value ?? '');
}
