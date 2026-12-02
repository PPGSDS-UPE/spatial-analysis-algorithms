'use client';

import { useQuery } from '@tanstack/react-query';
import { getPysusSystems } from '@/lib/api/pysus';

export function usePysusSystems() {
  return useQuery({ queryKey: ['pysus-systems'], queryFn: getPysusSystems });
}
