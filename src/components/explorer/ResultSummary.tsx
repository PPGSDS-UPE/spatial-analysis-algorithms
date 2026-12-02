import { Tag } from '@uigovpe/components';

type ResultSummaryProps = {
  items: Array<{ label: string; value: string }>;
};

/** Resumo do que foi consultado, exibido acima da tabela/mapa. */
export function ResultSummary({ items }: ResultSummaryProps) {
  return (
    <div className="result-summary">
      {items.map((item) => (
        <Tag key={item.label} severity="info" value={`${item.label}: ${item.value}`} />
      ))}
    </div>
  );
}
