import { getJson } from './request';
import type { PysusSystem } from '@/types/pysus';

export function getPysusSystems() {
  return getJson<PysusSystem[]>('/api/pysus/systems');
}
