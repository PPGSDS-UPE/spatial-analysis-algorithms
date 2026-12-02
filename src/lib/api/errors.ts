type ErrorPayload = {
  detail?: unknown;
  message?: unknown;
  error?: unknown;
  msg?: unknown;
};

function stringifyMessage(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim();

  if (Array.isArray(value)) {
    const messages = value.map(stringifyMessage).filter(Boolean) as string[];
    return messages.length > 0 ? messages.join(' ') : undefined;
  }

  if (value && typeof value === 'object') {
    const payload = value as ErrorPayload;
    return (
      stringifyMessage(payload.detail) ??
      stringifyMessage(payload.message) ??
      stringifyMessage(payload.error) ??
      stringifyMessage(payload.msg)
    );
  }

  return undefined;
}

/** Extrai a mensagem de erro de respostas da FastAPI (`detail`) ou do BFF (`message`). */
export function extractApiErrorMessage(payload: unknown): string | undefined {
  return stringifyMessage(payload);
}

const statusFallbacks: Record<number, string> = {
  404: 'Nenhum dado encontrado para os parâmetros informados.',
  422: 'Algum parâmetro da consulta é inválido. Revise os filtros.',
  502: 'Não foi possível conectar à API de dados.',
  504: 'A API demorou demais para responder. Tente um período ou região menor.',
};

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string | undefined,
    fallback = 'Não foi possível concluir a solicitação.'
  ) {
    super(message ?? statusFallbacks[status] ?? fallback);
    this.name = 'ApiRequestError';
  }
}

export function createApiRequestError(payload: unknown, status: number): ApiRequestError {
  const message = typeof payload === 'string' ? undefined : extractApiErrorMessage(payload);
  return new ApiRequestError(status, message);
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiRequestError) return error.message;
  if (error instanceof TypeError) return 'Falha de rede. Verifique sua conexão e tente novamente.';
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
