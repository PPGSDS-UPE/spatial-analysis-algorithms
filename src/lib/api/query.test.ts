import { describe, expect, it } from 'vitest';
import { buildQuery, withQuery } from './query';

describe('buildQuery', () => {
  it('repete a chave para listas, como o requests do Python', () => {
    expect(buildQuery({ years: [2022, 2023], states: ['PE'] })).toBe(
      'years=2022&years=2023&states=PE'
    );
  });

  it('serializa objetos como JSON', () => {
    const query = buildQuery({ filters: { patient_sex: ['M'] } });
    expect(new URLSearchParams(query).get('filters')).toBe('{"patient_sex":["M"]}');
  });

  it('omite valores vazios', () => {
    expect(buildQuery({ a: undefined, b: null, c: '', d: [], e: {}, f: 0, g: false })).toBe(
      'f=0&g=false'
    );
  });
});

describe('withQuery', () => {
  it('não adiciona "?" quando não há parâmetros', () => {
    expect(withQuery('/api/x', { a: undefined })).toBe('/api/x');
    expect(withQuery('/api/x', { a: 1 })).toBe('/api/x?a=1');
  });
});
