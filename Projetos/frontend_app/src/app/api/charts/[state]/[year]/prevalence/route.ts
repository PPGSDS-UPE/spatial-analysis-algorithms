import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS, validateMapSegments } from '@/lib/server-api-proxy';

export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/charts/[state]/[year]/prevalence'>
) {
  const { state, year } = await ctx.params;
  const invalid = validateMapSegments({ state, year });
  if (invalid) return invalid;
  return proxyRequest(request, `/charts/${state.toUpperCase()}/${year}/prevalence`, {
    timeoutMs: TIMEOUTS.data,
  });
}
