import { createApiRequestError } from './errors';
import type { QueryParams } from './query';
import { withQuery } from './query';

async function readErrorPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request(endpoint: string, params?: QueryParams, signal?: AbortSignal) {
  const response = await fetch(withQuery(endpoint, params), {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw createApiRequestError(await readErrorPayload(response), response.status);
  }

  return response;
}

/** Chamada JSON ao BFF (`/api/*`). Nunca chama a API externa diretamente. */
export async function getJson<T>(
  endpoint: string,
  params?: QueryParams,
  signal?: AbortSignal
): Promise<T> {
  const response = await request(endpoint, params, signal);
  return (await response.json()) as T;
}

/** Chamada binária ao BFF (imagens de mapa). */
export async function getBlob(
  endpoint: string,
  params?: QueryParams,
  signal?: AbortSignal
): Promise<Blob> {
  const response = await request(endpoint, params, signal);
  return response.blob();
}
