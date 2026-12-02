'use client';

import { AdminUserBar, AppLayout, useLayout } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import packageMetadata from '../../../package.json';
// O logo de PE tem texto branco: no menu claro ele fica sobre uma faixa azul (.sidebar-logo-pe).
import sidebarLogo from '@/assets/logo-pernambuco.png';
import systemSymbol from '@/assets/simbolo-explorador.svg';
import { AppSidebar } from './AppSidebar';
import { FeatureGate } from './FeatureGate';
import { buildBreadcrumb, findNavItem, navigationSections } from './navigation';

// O DS desenha o logo no tamanho recebido por props; a altura segue a proporção do arquivo.
const SIDEBAR_LOGO_WIDTH = 150;
const SIDEBAR_LOGO_HEIGHT = Math.round(
  (sidebarLogo.height * SIDEBAR_LOGO_WIDTH) / sidebarLogo.width
);

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed } = useLayout();

  return (
    <AppLayout className="backoffice-app-layout">
      <AppLayout.MainLayout>
        <nav aria-label="Navegação principal">
          <AppSidebar
            title="Explorador de Dados"
            sections={navigationSections}
            version={packageMetadata.version}
            logoClassName="sidebar-logo-pe"
            logo={{
              src: sidebarLogo.src,
              width: SIDEBAR_LOGO_WIDTH,
              height: SIDEBAR_LOGO_HEIGHT,
              alt: 'Governo de Pernambuco',
            }}
            collapsedLogo={{
              src: systemSymbol.src,
              width: 40,
              height: 40,
              alt: 'Explorador de Dados Espaciais',
            }}
          />
          {/* A seção que é link aponta aria-controls para "<título>-content". */}
          <span id="Início-content" className="visually-hidden">
            Acesso ao início
          </span>
        </nav>

        <AppLayout.ContentSection>
          <AdminUserBar
            ui={{
              userbarDropdown: { className: 'backoffice-userbar-trigger' },
              menuDropdown: { className: 'backoffice-userbar-menu' },
            }}
            user={{ name: 'Visitante', profile: 'Acesso público' }}
            avatarIcon="public"
            breadcrumb={{ items: buildBreadcrumb(pathname) }}
            menuMobileAction={toggleCollapsed}
          />

          <AppLayout.MainContent>
            <AppLayout.PageContent className="app-page-content">
              <div id="main-content" tabIndex={-1}>
                <FeatureGate item={findNavItem(pathname)}>{children}</FeatureGate>
              </div>
            </AppLayout.PageContent>
          </AppLayout.MainContent>
        </AppLayout.ContentSection>
      </AppLayout.MainLayout>
      <span className="visually-hidden" aria-live="polite">
        Menu {collapsed ? 'recolhido' : 'expandido'}
      </span>
    </AppLayout>
  );
}
