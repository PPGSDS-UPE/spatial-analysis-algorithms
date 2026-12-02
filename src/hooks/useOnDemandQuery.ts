'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

/**
 * Consulta disparada pelo usuário (botão "Consultar"/"Gerar mapa"), com cache por parâmetros:
 * repetir uma consulta já feita é instantâneo, como o `@st.cache_data` do Streamlit.
 */
export function useOnDemandQuery<TParams, TData>(
  key: string,
  fetcher: (params: TParams) => Promise<TData>
) {
  const [params, setParams] = useState<TParams | null>(null);

  const query = useQuery({
    queryKey: [key, params],
    queryFn: () => fetcher(params as TParams),
    enabled: params !== null,
    staleTime: Infinity,
    retry: false,
  });

  return {
    params,
    run: setParams,
    reset: () => setParams(null),
    data: query.data,
    error: query.error,
    loading: query.isFetching,
    idle: params === null,
    retry: () => void query.refetch(),
  };
}
