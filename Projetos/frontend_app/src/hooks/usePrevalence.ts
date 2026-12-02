'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getPrevalenceChart } from '@/lib/api/charts';
import { getMunicipalities } from '@/lib/api/ibge';
import { getPrevalenceGeojson, getPrevalenceMap } from '@/lib/api/maps';

export function usePrevalenceChart() {
  return useOnDemandQuery('prevalence-chart', getPrevalenceChart);
}

export function usePrevalenceMapImage() {
  return useOnDemandQuery('prevalence-map', getPrevalenceMap);
}

export function usePrevalenceGeojson() {
  return useOnDemandQuery('prevalence-geojson', getPrevalenceGeojson);
}

/** Municípios de uma UF (código IBGE de 6 dígitos, como no DATASUS), em cache na sessão. */
export function useMunicipalities(uf: string | undefined) {
  return useQuery({
    queryKey: ['ibge-municipalities', uf],
    queryFn: () => getMunicipalities(uf as string),
    enabled: Boolean(uf && /^[A-Z]{2}$/.test(uf) && uf !== 'BR'),
    staleTime: Infinity,
    retry: 1,
  });
}
