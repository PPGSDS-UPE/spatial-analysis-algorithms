'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getBirthRateMap } from '@/lib/api/maps';
import { getSinascSummary, getSinascVariables } from '@/lib/api/sinasc';
import { flattenSinascSummary } from '../utils/flatten-summary';

export function useSinascVariables() {
  return useQuery({ queryKey: ['sinasc-variables'], queryFn: getSinascVariables });
}

export function useSinascData() {
  return useOnDemandQuery('sinasc-data', async (params: Parameters<typeof getSinascSummary>[0]) => {
    const response = await getSinascSummary(params);
    return { rows: flattenSinascSummary(response.summary), columns: response.columns ?? [] };
  });
}

export function useBirthRateMap() {
  return useOnDemandQuery('sinasc-map', getBirthRateMap);
}
