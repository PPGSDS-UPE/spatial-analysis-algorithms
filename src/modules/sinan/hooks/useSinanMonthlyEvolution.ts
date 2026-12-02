'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { getSinanData } from '@/lib/api/sinan';
import type { SinanDataParams } from '@/types/sinan';
import { buildMonthlyRequests, sumCases } from '../utils/monthly-evolution';

/** Casos de um mês; `getSinanData` já repete respostas sem arquivo lido. */
async function fetchMonthCases(params: SinanDataParams): Promise<number> {
  return sumCases(await getSinanData(params));
}

type EvolutionState = {
  /** Parâmetros da consulta que originou a evolução (para saber se está desatualizada). */
  key: string | null;
  series: Array<{ year: number; values: Array<number | undefined> }>;
  done: number;
  total: number;
  running: boolean;
  error: unknown;
};

const IDLE: EvolutionState = {
  key: null,
  series: [],
  done: 0,
  total: 0,
  running: false,
  error: null,
};

export function evolutionKey(params: SinanDataParams | null) {
  return params ? JSON.stringify(params) : null;
}

/**
 * Busca os casos mês a mês, UMA consulta por vez: o backend fica muito mais lento
 * com consultas simultâneas. Cada mês aparece no gráfico assim que chega, e os
 * resultados ficam no cache do TanStack Query: repetir a mesma consulta é instantâneo.
 */
export function useSinanMonthlyEvolution() {
  const queryClient = useQueryClient();
  const [state, setState] = useState<EvolutionState>(IDLE);
  const runId = useRef(0);

  useEffect(() => {
    const ref = runId;
    return () => {
      ref.current += 1;
    };
  }, []);

  async function run(params: SinanDataParams) {
    const id = ++runId.current;
    const requests = buildMonthlyRequests(params);
    const years = [...new Set(requests.map((request) => request.year))];
    const queries = requests.filter((request) => request.kind === 'query').length;

    setState({
      key: evolutionKey(params),
      series: years.map((year) => ({ year, values: Array(12).fill(undefined) })),
      done: 0,
      total: queries,
      running: true,
      error: null,
    });

    for (const request of requests) {
      if (runId.current !== id) return;
      if (request.kind === 'future') continue;

      let value = 0;
      if (request.kind === 'query') {
        try {
          value = await queryClient.fetchQuery({
            queryKey: ['sinan-month-cases', request.params],
            queryFn: () => fetchMonthCases(request.params),
            staleTime: Infinity,
          });
        } catch (error) {
          if (runId.current === id) {
            setState((current) => ({ ...current, running: false, error }));
          }
          return;
        }
      }

      if (runId.current !== id) return;
      setState((current) => ({
        ...current,
        done: current.done + (request.kind === 'query' ? 1 : 0),
        series: current.series.map((item) =>
          item.year === request.year
            ? {
                ...item,
                values: item.values.map((old, index) =>
                  index === request.month - 1 ? value : old
                ),
              }
            : item
        ),
      }));
    }

    if (runId.current === id) setState((current) => ({ ...current, running: false }));
  }

  function cancel() {
    runId.current += 1;
    setState((current) => ({ ...current, running: false }));
  }

  return { ...state, run, cancel };
}
