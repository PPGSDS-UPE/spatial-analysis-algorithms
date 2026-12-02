export type QueryPrimitive = string | number | boolean;
export type QueryValue =
  QueryPrimitive | null | undefined | ReadonlyArray<string | number> | Record<string, unknown>;
export type QueryParams = Record<string, QueryValue>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Serializa parâmetros no mesmo formato que o `requests` do Python enviava para a FastAPI:
 * listas viram chaves repetidas (`years=2022&years=2023`) e objetos viram JSON.
 * Valores vazios são omitidos.
 */
export function buildQuery(params: QueryParams): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue;

    if (Array.isArray(value)) {
      value.forEach((item) => search.append(key, String(item)));
      continue;
    }

    if (isPlainObject(value)) {
      if (Object.keys(value).length === 0) continue;
      search.append(key, JSON.stringify(value));
      continue;
    }

    search.append(key, String(value));
  }

  return search.toString();
}

export function withQuery(path: string, params?: QueryParams): string {
  if (!params) return path;
  const query = buildQuery(params);
  return query ? `${path}?${query}` : path;
}
