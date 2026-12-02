'use client';

import type { TabViewItem } from '@uigovpe/components';
import { Icon, TabView } from '@uigovpe/components';
import type { ReactNode } from 'react';

export const RESULT_TABS = ['tabela', 'graficos', 'mapa'] as const;
export type ResultTab = (typeof RESULT_TABS)[number];

type ResultsTabsProps = {
  value: ResultTab;
  onChange: (value: ResultTab) => void;
  table: ReactNode;
  /** Opcional: telas sem gráficos mostram só Tabela e Mapa. */
  charts?: ReactNode;
  map: ReactNode;
};

type TabChangeHandler = (event: { index: number }) => void;

export function ResultsTabs({ value, onChange, table, charts, map }: ResultsTabsProps) {
  const tabs: Array<{ key: ResultTab; item: TabViewItem }> = [
    {
      key: 'tabela',
      item: {
        header: 'Tabela',
        icon: <Icon icon="table_rows" aria-hidden="true" />,
        content: <div className="surface surface--padded">{table}</div>,
      },
    },
    ...(charts
      ? [
          {
            key: 'graficos' as const,
            item: {
              header: 'Gráficos',
              icon: <Icon icon="bar_chart" aria-hidden="true" />,
              content: charts,
            },
          },
        ]
      : []),
    {
      key: 'mapa',
      item: { header: 'Mapa', icon: <Icon icon="map" aria-hidden="true" />, content: map },
    },
  ];

  const activeIndex = Math.max(
    tabs.findIndex((tab) => tab.key === value),
    0
  );

  // A tipagem do TabView do DS declara onTabChange sem argumentos, mas o PrimeReact
  // entrega o evento com o índice da aba; o cast só recupera esse parâmetro.
  const handleTabChange: TabChangeHandler = (event) => onChange(tabs[event.index].key);

  return (
    <TabView
      className="results-tabs"
      items={tabs.map((tab) => tab.item)}
      activeIndex={activeIndex}
      renderActiveOnly={false}
      onTabChange={handleTabChange as unknown as () => void}
    />
  );
}
