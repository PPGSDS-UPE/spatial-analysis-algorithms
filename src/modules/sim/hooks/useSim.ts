'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getMortalityMap } from '@/lib/api/maps';
import { getSimData, getSimVariables } from '@/lib/api/sim';

export function useSimVariables() {
  return useQuery({ queryKey: ['sim-variables'], queryFn: getSimVariables });
}

export function useSimData() {
  return useOnDemandQuery('sim-data', getSimData);
}

export function useMortalityMap() {
  return useOnDemandQuery('sim-map', getMortalityMap);
}
