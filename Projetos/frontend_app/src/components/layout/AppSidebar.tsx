'use client';

import {
  SidebarFooter,
  SidebarItem,
  SidebarLogo,
  SidebarSection,
  SidebarToggleButton,
  useLayout,
  useWindowSize,
} from '@uigovpe/components';
import type { SidebarProps } from '@uigovpe/components';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { findSectionId } from './navigation';

type AppSidebarProps = Pick<SidebarProps, 'title' | 'sections' | 'version' | 'logo'> & {
  logoClassName?: string;
  /**
   * Símbolo do menu recolhido. Sem ele, o `SidebarLogo` desenharia as iniciais do título ("ED").
   */
  collapsedLogo?: SidebarProps['logo'];
};

/**
 * Mesma marcação do `AdminSideBar` do DS, montada com as peças que ele exporta. O `AdminSideBar`
 * navega com `window.location.href`: cada clique recarrega a página, fecha os grupos e, abaixo do
 * breakpoint, recolhe o menu. Aqui a navegação passa pelo router do Next e o grupo da página atual
 * abre sozinho.
 */
export function AppSidebar({
  title,
  sections,
  version,
  logo,
  logoClassName,
  collapsedLogo,
}: AppSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { collapsed, setCollapsed, hovered, breakpoint, template } = useLayout();
  const { width } = useWindowSize();
  const overlay = breakpoint !== undefined && width <= breakpoint;
  const showLabels = !collapsed || hovered;

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    openSection({}, pathname)
  );
  const [expandedPath, setExpandedPath] = useState(pathname);
  if (expandedPath !== pathname) {
    setExpandedPath(pathname);
    setExpanded((current) => openSection(current, pathname));
  }

  // O SidebarItem mostra um spinner ao clicar e só o tira quando `currentPath` muda; no clique na
  // página atual a rota não muda, então os itens são remontados para limpar o spinner.
  const [itemsKey, setItemsKey] = useState(0);

  function navigate(link: string) {
    if (link === pathname) {
      setItemsKey((key) => key + 1);
      return;
    }
    router.push(link);
    // Abaixo do breakpoint o menu cobre o conteúdo; fecha para mostrar a página escolhida.
    if (overlay) setCollapsed(true);
  }

  function toggle(sectionId: string) {
    setExpanded((current) => ({ ...current, [sectionId]: !current[sectionId] }));
  }

  return (
    <div className="theme-default">
      <div
        className={[
          'admin-sidebar',
          showLabels ? 'admin-sidebar-expanded' : 'admin-sidebar-collapsed',
          overlay ? 'admin-sidebar-breakpoint' : '',
          hovered ? 'admin-sidebar-hovered' : '',
          template === 'backoffice' ? 'admin-sidebar-backoffice' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <section className="admin-sidebar-sidebar-content">
          <div className="admin-sidebar-header-container">
            <div className="admin-sidebar-header">
              <SidebarToggleButton />
            </div>
          </div>
          <section className="admin-sidebar-container">
            {!showLabels && collapsedLogo ? (
              <div className="admin-sidebar-sidebar-logo sidebar-symbol">
                {/* eslint-disable-next-line @next/next/no-img-element -- mesma tag do SidebarLogo */}
                <img
                  src={collapsedLogo.src}
                  width={collapsedLogo.width}
                  height={collapsedLogo.height}
                  alt={collapsedLogo.alt}
                />
              </div>
            ) : (
              <SidebarLogo
                title={title}
                collapsed={collapsed}
                hovered={hovered}
                logo={logo}
                className={logoClassName}
              />
            )}
            <div className="admin-sidebar-content">
              {sections.map((section) => (
                <SidebarSection
                  key={section.id}
                  section={section}
                  collapsed={collapsed}
                  sidebarHovered={hovered}
                  expanded={Boolean(expanded[section.id])}
                  onToggle={() => toggle(section.id)}
                  onNavigate={navigate}
                  currentPath={pathname}
                  themeApp="default"
                >
                  {section.items?.map((item) => (
                    <SidebarItem
                      key={`${item.id}-${itemsKey}`}
                      item={item}
                      collapsed={collapsed}
                      sidebarHovered={hovered}
                      onNavigate={navigate}
                      currentPath={pathname}
                      themeApp="default"
                    />
                  ))}
                </SidebarSection>
              ))}
            </div>
            {version && <SidebarFooter version={version} collapsed={collapsed} />}
          </section>
        </section>
      </div>
    </div>
  );
}

function openSection(current: Record<string, boolean>, pathname: string): Record<string, boolean> {
  const sectionId = findSectionId(pathname);
  return sectionId && !current[sectionId] ? { ...current, [sectionId]: true } : current;
}
