import type { IconName, SidebarSectionProps } from '@uigovpe/components';

export type NavItem = {
  title: string;
  href: string;
  icon: IconName;
  description: string;
  /**
   * Tela ainda não liberada: a rota mostra o aviso "Em construção" no lugar da página,
   * mas o módulo continua no código. Para liberar, basta remover esta flag.
   */
  underConstruction?: boolean;
};

export type NavSection = {
  id: string;
  label?: string;
  /** Ícone do grupo: com o menu recolhido, o DS mostra só os grupos. */
  icon?: IconName;
  items: NavItem[];
};

export const NAVIGATION: NavSection[] = [
  {
    id: 'inicio',
    items: [
      {
        title: 'Início',
        href: '/',
        icon: 'home',
        description: 'Visão geral das fontes de dados disponíveis.',
      },
    ],
  },
  {
    id: 'saude',
    label: 'Saúde · DATASUS',
    icon: 'health_and_safety',
    items: [
      {
        title: 'SINAN',
        href: '/sinan',
        icon: 'coronavirus',
        description: 'Agravos de notificação: casos e prevalência por município.',
      },
      {
        title: 'e-SUS Notifica',
        href: '/esus',
        icon: 'biotech',
        description: 'Doença de Chagas crônica: casos e prevalência por município de residência.',
      },
      {
        title: 'SIM',
        href: '/sim',
        icon: 'monitor_heart',
        description: 'Mortalidade: óbitos e taxa de mortalidade por município.',
        underConstruction: true,
      },
      {
        title: 'SINASC',
        href: '/sinasc',
        icon: 'child_care',
        description: 'Nascidos vivos: nascimentos, perfil das mães e natalidade.',
        underConstruction: true,
      },
      {
        title: 'CNES',
        href: '/cnes',
        icon: 'local_hospital',
        description: 'Estabelecimentos, leitos, profissionais e equipamentos.',
        underConstruction: true,
      },
    ],
  },
  {
    id: 'territorio',
    label: 'Território · IBGE',
    icon: 'public',
    items: [
      {
        title: 'SIDRA',
        href: '/sidra',
        icon: 'table_chart',
        description: 'Consulta qualquer tabela do Sistema IBGE de Recuperação Automática.',
      },
      {
        title: 'Camadas regionais',
        href: '/regional-map',
        icon: 'layers',
        description: 'Municípios e regiões imediatas e intermediárias de um estado.',
      },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAVIGATION.flatMap((section) => section.items);

export const UNDER_CONSTRUCTION_LABEL = 'Em construção';

function matches(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => matches(pathname, item.href));
}

/** Grupo do menu que contém a rota, para abri-lo ao chegar na página. */
export function findSectionId(pathname: string): string | undefined {
  return NAVIGATION.find(
    (section) => section.label && section.items.some((item) => matches(pathname, item.href))
  )?.id;
}

/** Sufixo curto no menu de 16rem; a página mostra o aviso completo "Em construção". */
function itemLabel(item: NavItem) {
  return item.underConstruction ? `${item.title} · em breve` : item.title;
}

/** Ids de item viram seletores CSS no tooltip do DS: precisam ser ids válidos. */
function itemId(href: string) {
  return `nav${href.replace(/[^a-z0-9]+/gi, '-')}`;
}

/** A navegação do app no formato de seções da sidebar do DS. */
export const navigationSections: SidebarSectionProps[] = NAVIGATION.map((section) =>
  section.label
    ? {
        id: section.id,
        title: section.label,
        expandable: true,
        icon: section.icon,
        items: section.items.map((item) => ({
          id: itemId(item.href),
          label: itemLabel(item),
          link: item.href,
          icon: item.icon,
        })),
      }
    : {
        // Seção que é link (Início): sem ícone, como o Dashboard da referência.
        id: section.id,
        title: section.items[0].title,
        link: section.items[0].href,
      }
);

export type BreadcrumbItem = { label: string; url?: string };

/** Breadcrumb a partir da rota: só o item do menu lateral da página atual. */
export function buildBreadcrumb(pathname: string): BreadcrumbItem[] {
  const item = findNavItem(pathname);
  return [{ label: item?.title ?? 'Explorador de Dados' }];
}
