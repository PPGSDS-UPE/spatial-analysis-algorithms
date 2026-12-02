'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getSinanData, getSinanVariables } from '@/lib/api/sinan';

export function useSinanVariables() {
  return useQuery({ queryKey: ['sinan-variables'], queryFn: getSinanVariables });
}

export function useSinanData() {
  return useOnDemandQuery('sinan-data', getSinanData);
}
