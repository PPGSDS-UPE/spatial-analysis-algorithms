import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS, validateMapSegments } from '@/lib/server-api-proxy';

export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/maps/[state]/[year]/mortality'>
) {
  const { state, year } = await ctx.params;
  const invalid = validateMapSegments({ state, year });
  if (invalid) return invalid;
  return proxyRequest(request, `/maps/${state.toUpperCase()}/${year}/mortality`, {
    timeoutMs: TIMEOUTS.map,
  });
}
