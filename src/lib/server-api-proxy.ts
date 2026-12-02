import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

type ProxyOptions = {
  /** Tempo máximo de espera pela API externa. Mapas e consultas DATASUS são lentos. */
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 30_000;

function getApiBaseUrl(): string | undefined {
  return process.env.API_BASE_URL?.replace(/\/+$/, '');
}

function errorResponse(status: number, detail: string) {
  return NextResponse.json({ detail }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Encaminha uma requisição GET do browser para a API FastAPI.
 * A URL da API fica só no servidor (`API_BASE_URL`), e o corpo é repassado em stream,
 * o que serve tanto para JSON quanto para as imagens PNG de mapas.
 */
export async function proxyRequest(
  request: NextRequest,
  targetEndpoint: string,
  { timeoutMs = DEFAULT_TIMEOUT_MS }: ProxyOptions = {}
) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.error('API_BASE_URL não configurada.');
    return errorResponse(500, 'A aplicação não está configurada para acessar a API de dados.');
  }

  const search = new URL(request.url).search;

  try {
    const upstream = await fetch(`${baseUrl}${targetEndpoint}${search}`, {
      method: 'GET',
      headers: { Accept: request.headers.get('accept') ?? '*/*' },
      cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs)]),
    });

    const headers = new Headers({ 'Cache-Control': 'no-store' });
    const contentType = upstream.headers.get('content-type');
    if (contentType) headers.set('Content-Type', contentType);

    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return errorResponse(
        504,
        'A API demorou demais para responder. Tente um período ou região menor.'
      );
    }
    if (request.signal.aborted) {
      return errorResponse(499, 'Requisição cancelada.');
    }
    console.error(`Erro no proxy para ${targetEndpoint}:`, error);
    return errorResponse(502, 'Não foi possível conectar à API de dados.');
  }
}

const STATE_PATTERN = /^[A-Za-z]{2}$/;
const YEAR_PATTERN = /^\d{4}$/;

/** Valida segmentos de rota antes de montá-los na URL da API externa. */
export function validateMapSegments(segments: { state?: string; year?: string }) {
  if (segments.state !== undefined && !STATE_PATTERN.test(segments.state)) {
    return errorResponse(400, 'UF inválida. Use a sigla com 2 letras (ex.: PE).');
  }
  if (segments.year !== undefined && !YEAR_PATTERN.test(segments.year)) {
    return errorResponse(400, 'Ano inválido.');
  }
  return null;
}

export const TIMEOUTS = {
  list: 60_000,
  map: 180_000,
  data: 240_000,
} as const;
