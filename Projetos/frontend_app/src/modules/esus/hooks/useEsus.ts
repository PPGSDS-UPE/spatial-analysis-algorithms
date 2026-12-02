'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getEsusData, getEsusVariables } from '@/lib/api/esus';

export function useEsusVariables() {
  return useQuery({ queryKey: ['esus-variables'], queryFn: getEsusVariables });
}

export function useEsusData() {
  return useOnDemandQuery('esus-data', getEsusData);
}
