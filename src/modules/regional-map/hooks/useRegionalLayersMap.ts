'use client';

import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getRegionalLayersMap } from '@/lib/api/maps';

export function useRegionalLayersMap() {
  return useOnDemandQuery('regional-layers-map', getRegionalLayersMap);
}
