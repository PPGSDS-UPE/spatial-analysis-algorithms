'use client';

import { TextLink } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import type { NavItem } from './navigation';
import { UNDER_CONSTRUCTION_LABEL } from './navigation';
import { PageHeader } from './PageHeader';

type FeatureGateProps = {
  item?: NavItem;
  children: ReactNode;
};

/**
 * Para telas marcadas com `underConstruction` em `navigation.ts`, mostra o aviso no lugar da
 * página. O módulo continua implementado e volta a aparecer ao remover a flag.
 */
export function FeatureGate({ item, children }: FeatureGateProps) {
  if (!item?.underConstruction) return <>{children}</>;

  return (
    <section className="page" aria-label={item.title}>
      <PageHeader title={item.title} description={item.description} />
      <EmptyState
        icon="construction"
        title={UNDER_CONSTRUCTION_LABEL}
        description="Esta área ainda está sendo preparada e estará disponível em breve."
      >
        <TextLink href="/">Voltar ao início</TextLink>
      </EmptyState>
    </section>
  );
}
