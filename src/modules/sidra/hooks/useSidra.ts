'use client';

import { useQuery } from '@tanstack/react-query';
import { useOnDemandQuery } from '@/hooks/useOnDemandQuery';
import { getSidraMetadata, getSidraTables, querySidraTable } from '@/lib/api/sidra';

export function useSidraTables() {
  return useQuery({ queryKey: ['sidra-tables'], queryFn: getSidraTables, staleTime: Infinity });
}

export function useSidraMetadata(tableId: string | null) {
  return useQuery({
    queryKey: ['sidra-metadata', tableId],
    queryFn: () => getSidraMetadata(tableId as string),
    enabled: Boolean(tableId),
    staleTime: Infinity,
    retry: false,
  });
}

export function useSidraQuery() {
  return useOnDemandQuery('sidra-query', querySidraTable);
}
