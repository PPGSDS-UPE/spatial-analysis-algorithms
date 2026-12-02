import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSinanData, SINAN_FILES_UNAVAILABLE } from './sinan';

const params = { disease_code: 'COQU', years: [2023], states: ['PE'] };

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200 });
}

const noFiles = { metadata: { columns: [] }, summary_by_municipality: [] };
const withRows = {
  metadata: { columns: ['SEM_PRI'] },
  summary_by_municipality: [{ geo_code: '261160', total_cases: 3 }],
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('getSinanData', () => {
  it('repete a consulta quando nenhum arquivo foi lido e devolve o resultado seguinte', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(noFiles))
      .mockResolvedValueOnce(jsonResponse(withRows));
    vi.stubGlobal('fetch', fetchMock);

    const promise = getSinanData(params);
    await vi.runAllTimersAsync();

    await expect(promise).resolves.toEqual(withRows.summary_by_municipality);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('falha com aviso em vez de devolver "0 casos" se os arquivos nunca forem lidos', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(noFiles))
    );

    const promise = getSinanData(params);
    const assertion = expect(promise).rejects.toThrow(SINAN_FILES_UNAVAILABLE);
    await vi.runAllTimersAsync();
    await assertion;
  });

  it('aceita zero casos quando os arquivos foram lidos', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({ metadata: { columns: ['SEM_PRI'] }, summary_by_municipality: [] })
      )
    );
    await expect(getSinanData(params)).resolves.toEqual([]);
  });
});
