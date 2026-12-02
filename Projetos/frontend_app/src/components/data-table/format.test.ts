import { describe, expect, it } from 'vitest';
import { collectColumnKeys, formatCell, humanizeKey, slugify, toCsv } from './format';

describe('format', () => {
  it('formata números no padrão brasileiro', () => {
    expect(formatCell(1234.5)).toBe('1.234,5');
    expect(formatCell(null)).toBe('—');
  });

  it('humaniza chaves snake_case', () => {
    expect(humanizeKey('total_cases')).toBe('Total de casos');
    expect(humanizeKey('State_Name')).toBe('UF');
    expect(humanizeKey('new_field')).toBe('New field');
  });

  it('coleta colunas de todas as linhas da amostra', () => {
    expect(collectColumnKeys([{ a: 1 }, { b: 2, a: 3 }])).toEqual(['a', 'b']);
  });

  it('gera CSV com ponto e vírgula e escapa aspas', () => {
    const csv = toCsv([{ a: 'x;y', b: 'diz "oi"' }], ['a', 'b']);
    expect(csv).toBe('﻿a;b\r\n"x;y";"diz ""oi"""');
  });

  it('gera slugs sem acentos', () => {
    expect(slugify('Taxa de Incidência - PE')).toBe('taxa-de-incidencia-pe');
  });
});
