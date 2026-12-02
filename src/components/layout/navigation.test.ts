import { describe, expect, it } from 'vitest';
import { buildBreadcrumb, findNavItem, findSectionId, navigationSections } from './navigation';

describe('navigation', () => {
  it('abre o grupo do menu que contém a página atual', () => {
    expect(findSectionId('/sinan')).toBe('saude');
    expect(findSectionId('/regional-map')).toBe('territorio');
    expect(findSectionId('/')).toBeUndefined();
  });

  it('monta o breadcrumb pelo item do menu', () => {
    expect(buildBreadcrumb('/sidra')).toEqual([{ label: 'SIDRA' }]);
    expect(buildBreadcrumb('/')).toEqual([{ label: 'Início' }]);
  });

  it('não confunde a raiz com as demais rotas', () => {
    expect(findNavItem('/sinan')?.title).toBe('SINAN');
    expect(findNavItem('/inexistente')).toBeUndefined();
  });

  it('gera ids de item válidos como seletor CSS (usados pelo tooltip do DS)', () => {
    const ids = navigationSections.flatMap(
      (section) => section.items?.map((item) => item.id) ?? []
    );
    ids.forEach((id) => expect(id).toMatch(/^[a-zA-Z][\w-]*$/));
  });
});
