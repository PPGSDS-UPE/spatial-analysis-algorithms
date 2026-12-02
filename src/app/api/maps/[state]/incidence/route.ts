import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS, validateMapSegments } from '@/lib/server-api-proxy';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/maps/[state]/incidence'>) {
  const { state } = await ctx.params;
  const invalid = validateMapSegments({ state });
  if (invalid) return invalid;
  return proxyRequest(request, `/maps/${state.toUpperCase()}/incidence`, {
    timeoutMs: TIMEOUTS.map,
  });
}
