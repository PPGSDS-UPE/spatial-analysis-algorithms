import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { proxyRequest, TIMEOUTS } from '@/lib/server-api-proxy';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/sidra/tables/[id]'>) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ detail: 'Código de tabela inválido.' }, { status: 400 });
  }
  return proxyRequest(request, `/sidra/tables/${id}`, { timeoutMs: TIMEOUTS.list });
}
