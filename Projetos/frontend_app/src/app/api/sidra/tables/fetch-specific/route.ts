import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS } from '@/lib/server-api-proxy';

export function GET(request: NextRequest) {
  return proxyRequest(request, '/sidra/tables/fetch-specific', { timeoutMs: TIMEOUTS.data });
}
