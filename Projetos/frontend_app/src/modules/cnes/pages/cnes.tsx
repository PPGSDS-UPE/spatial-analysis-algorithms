import { Card, Icon, Tag, Typography } from '@uigovpe/components';
import type { IconName } from '@uigovpe/components';
import { EmptyState } from '@/components/feedback/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';

const PLANNED: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: 'bed', title: 'Leitos', description: 'Leitos hospitalares por tipo e município.' },
  {
    icon: 'stethoscope',
    title: 'Profissionais',
    description: 'Profissionais de saúde por ocupação e estabelecimento.',
  },
  { icon: 'build', title: 'Equipamentos', description: 'Equipamentos disponíveis na rede.' },
];

export default function CnesPage() {
  return (
    <section className="page" aria-label="CNES">
      <PageHeader title="CNES" description="Cadastro Nacional de Estabelecimentos de Saúde." />
      <EmptyState
        icon="local_hospital"
        title="Consultas do CNES em desenvolvimento"
        description="As consultas abaixo estarão disponíveis em breve nesta interface."
      />
      <div className="cards-grid">
        {PLANNED.map((item) => (
          <Card key={item.title} elevation="low">
            <div className="card-content">
              <div className="card-content__top">
                <Icon icon={item.icon} size="large" aria-hidden="true" />
                <Tag severity="warning" value="Em breve" />
              </div>
              <Typography variant="h4">{item.title}</Typography>
              <Typography variant="p" size="sm" className="supporting-text">
                {item.description}
              </Typography>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
