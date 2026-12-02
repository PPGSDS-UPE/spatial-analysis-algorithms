'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { getMunicipalities } from '@/lib/api/ibge';
import { BRAZIL, UFS } from '@/lib/constants/geo';

const UF_NAMES = new Map(UFS.map((uf) => [uf.ibge ?? '', uf.name]));

/**
 * Traduz códigos geográficos do DATASUS em nomes.
 * Em uma UF: códigos de município (6 dígitos). No Brasil: códigos de UF (2 dígitos).
 */
export function useGeoNames(uf: string | undefined) {
  const isBrazil = !uf || uf === BRAZIL.code;

  const municipalities = useQuery({
    queryKey: ['ibge-municipalities', uf],
    queryFn: () => getMunicipalities(uf as string),
    enabled: !isBrazil,
    staleTime: Infinity,
    retry: 1,
  });

  return useMemo(() => {
    const names = isBrazil
      ? UF_NAMES
      : new Map((municipalities.data ?? []).map((item) => [item.code, item.name]));
    return (code: unknown) => {
      const key = String(code ?? '').trim();
      return names.get(key) ?? names.get(key.slice(0, 6)) ?? key;
    };
  }, [isBrazil, municipalities.data]);
}
