import { describe, expect, it } from 'vitest';
import {
  buildBreadcrumb,
  findNavItem,
  findSectionId,
  NAV_ITEMS,
  navigationSections,
} from './navigation';

describe('navigation', () => {
  it('abre o grupo do menu que contém a página atual', () => {
    expect(findSectionId('/sinan')).toBe('chagas');
    expect(findSectionId('/esus')).toBe('chagas');
    expect(findSectionId('/')).toBeUndefined();
  });

  it('monta o breadcrumb pelo item do menu', () => {
    expect(buildBreadcrumb('/esus')).toEqual([{ label: 'e-SUS Notifica' }]);
    expect(buildBreadcrumb('/')).toEqual([{ label: 'Início' }]);
  });

  it('não confunde a raiz com as demais rotas', () => {
    expect(findNavItem('/sinan')?.title).toBe('SINAN');
    expect(findNavItem('/inexistente')).toBeUndefined();
  });

  it('mostra só as telas da doença de Chagas (e-SUS e SINAN)', () => {
    expect(NAV_ITEMS.map((item) => item.href)).toEqual(['/', '/esus', '/sinan']);
  });

  it('gera ids de item válidos como seletor CSS (usados pelo tooltip do DS)', () => {
    const ids = navigationSections.flatMap(
      (section) => section.items?.map((item) => item.id) ?? []
    );
    ids.forEach((id) => expect(id).toMatch(/^[a-zA-Z][\w-]*$/));
  });
});
