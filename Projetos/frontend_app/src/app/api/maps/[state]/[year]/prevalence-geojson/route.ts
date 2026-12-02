import type { NextRequest } from 'next/server';
import { proxyRequest, TIMEOUTS, validateMapSegments } from '@/lib/server-api-proxy';

// Por ano de diagnóstico, o e-SUS lê vários arquivos anuais: usa o tempo das consultas de dados.
export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/maps/[state]/[year]/prevalence-geojson'>
) {
  const { state, year } = await ctx.params;
  const invalid = validateMapSegments({ state, year });
  if (invalid) return invalid;
  return proxyRequest(request, `/maps/${state.toUpperCase()}/${year}/prevalence-geojson`, {
    timeoutMs: TIMEOUTS.data,
  });
}
