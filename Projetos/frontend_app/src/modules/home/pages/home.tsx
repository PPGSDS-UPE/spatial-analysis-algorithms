'use client';

import { Card, Icon, Tag, TextLink, Typography } from '@uigovpe/components';
import Link from 'next/link';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageHeader } from '@/components/layout/PageHeader';
import { NAVIGATION, UNDER_CONSTRUCTION_LABEL } from '@/components/layout/navigation';
import { getErrorMessage } from '@/lib/api/errors';
import { usePysusSystems } from '../hooks/usePysusSystems';

/** Sistemas da API usados pela plataforma (foco na doença de Chagas). */
const SYSTEM_ROUTES: Record<string, string> = {
  ESUS: '/esus',
  SINAN: '/sinan',
};

export default function HomePage() {
  const systems = usePysusSystems();
  const sections = NAVIGATION.filter((section) => section.label);

  return (
    <section className="page" aria-label="Início">
      <PageHeader
        title="Explorador de Dados Espaciais · Doença de Chagas"
        description="Consulte os casos de doença de Chagas no e-SUS Notifica (forma crônica) e no SINAN (forma aguda), visualize em tabelas e gráficos e gere mapas de prevalência por estado e município."
      />

      {sections.map((section) => (
        <section key={section.id} className="stack" aria-label={section.label}>
          <p className="section-label">{section.label}</p>
          <div className="cards-grid">
            {section.items.map((item) => (
              <Link key={item.href} href={item.href} className="card-link">
                <Card elevation="low">
                  <div className="card-content">
                    <div className="card-content__top">
                      <Icon icon={item.icon} size="large" aria-hidden="true" />
                      {item.underConstruction && (
                        <Tag severity="warning" value={UNDER_CONSTRUCTION_LABEL} />
                      )}
                    </div>
                    <Typography variant="h4">{item.title}</Typography>
                    <Typography variant="p" size="sm" className="supporting-text">
                      {item.description}
                    </Typography>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="stack" aria-label="Sistemas disponíveis na API">
        <p className="section-label">Sistemas DATASUS usados</p>
        {systems.isPending && (
          <Typography variant="p" size="sm" className="supporting-text">
            Carregando sistemas...
          </Typography>
        )}
        {systems.error && (
          <ErrorState
            message={getErrorMessage(systems.error, 'Não foi possível listar os sistemas.')}
            onRetry={() => void systems.refetch()}
          />
        )}
        {systems.data && (
          <div className="row">
            {systems.data
              .filter((system) => SYSTEM_ROUTES[system.code])
              .map((system) => {
                const href = SYSTEM_ROUTES[system.code];
                const text = `${system.code} · ${system.name}`;
                return href ? (
                  <TextLink key={system.code} href={href}>
                    {text}
                  </TextLink>
                ) : (
                  <Tag key={system.code} severity="secondary" value={text} />
                );
              })}
          </div>
        )}
      </section>
    </section>
  );
}
