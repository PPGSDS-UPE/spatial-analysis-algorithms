import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS } from '@/lib/server-api-proxy';

export function GET(request: NextRequest) {
  return proxyRequest(request, '/pysus/sinan/fetch-data', { timeoutMs: TIMEOUTS.data });
}
