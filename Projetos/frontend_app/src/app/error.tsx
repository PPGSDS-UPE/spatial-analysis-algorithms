'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="standalone-page">
      <ErrorState
        title="Algo deu errado"
        message="Ocorreu um erro inesperado ao exibir esta página."
        onRetry={reset}
      />
    </main>
  );
}
