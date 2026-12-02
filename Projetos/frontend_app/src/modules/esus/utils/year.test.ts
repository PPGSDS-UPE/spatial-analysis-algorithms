import { describe, expect, it } from 'vitest';
import { ESUS_DEFAULT_YEAR } from '../constants';
import { yearForBasis } from './year';

describe('yearForBasis', () => {
  it('mantém anos válidos na base escolhida', () => {
    expect(yearForBasis(2024, 'notificacao')).toBe(2024);
    expect(yearForBasis(2010, 'diagnostico')).toBe(2010);
  });

  it('volta ao ano padrão quando o ano não existe por notificação', () => {
    expect(yearForBasis(2010, 'notificacao')).toBe(ESUS_DEFAULT_YEAR);
  });
});
