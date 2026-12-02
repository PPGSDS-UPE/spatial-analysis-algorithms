import type { ReactNode } from 'react';

type ExplorerLayoutProps = {
  filters: ReactNode;
  children: ReactNode;
};

/** Filtros fixos à esquerda no desktop; empilhados acima dos resultados no celular. */
export function ExplorerLayout({ filters, children }: ExplorerLayoutProps) {
  return (
    <div className="explorer">
      <aside className="explorer__filters" aria-label="Filtros da consulta">
        {filters}
      </aside>
      <section className="explorer__results" aria-label="Resultados">
        {children}
      </section>
    </div>
  );
}
