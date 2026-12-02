import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import type { Municipality } from '@/types/ibge';

const IBGE_LOCALITIES_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados';
const ONE_DAY = 60 * 60 * 24;

type IbgeMunicipality = { id: number; nome: string };

/** Nomes dos municípios de uma UF (API pública de localidades do IBGE), com cache de 1 dia. */
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/ibge/municipios/[uf]'>) {
  const { uf } = await ctx.params;
  if (!/^[A-Za-z]{2}$/.test(uf)) {
    return NextResponse.json({ detail: 'UF inválida.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${IBGE_LOCALITIES_URL}/${uf.toUpperCase()}/municipios`, {
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      return NextResponse.json(
        { detail: 'Não foi possível obter os nomes dos municípios.' },
        { status: 502 }
      );
    }

    const municipalities = (await response.json()) as IbgeMunicipality[];
    const body: Municipality[] = municipalities.map((item) => ({
      code: String(item.id).slice(0, 6),
      name: item.nome,
    }));

    return NextResponse.json(body, {
      headers: { 'Cache-Control': `public, max-age=${ONE_DAY}` },
    });
  } catch (error) {
    console.error('Erro ao consultar municípios no IBGE:', error);
    return NextResponse.json(
      { detail: 'Não foi possível obter os nomes dos municípios.' },
      { status: 502 }
    );
  }
}
