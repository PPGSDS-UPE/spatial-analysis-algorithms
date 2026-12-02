import type { IconName } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { getErrorMessage } from '@/lib/api/errors';

type ResultPanelProps = {
  /** A consulta ainda não foi disparada pelo usuário. */
  idle: boolean;
  loading: boolean;
  error: unknown;
  isEmpty?: boolean;
  onRetry?: () => void;
  idleIcon?: IconName;
  idleTitle: string;
  idleDescription?: ReactNode;
  loadingTitle: string;
  loadingDescription?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  errorFallback?: string;
  children: ReactNode;
};

/** Centraliza os estados de uma área de resultado: aguardando, carregando, erro, vazio e dados. */
export function ResultPanel({
  idle,
  loading,
  error,
  isEmpty = false,
  onRetry,
  idleIcon,
  idleTitle,
  idleDescription,
  loadingTitle,
  loadingDescription,
  emptyTitle = 'Nenhum registro encontrado',
  emptyDescription = 'Tente outro período, estado ou remova alguns filtros.',
  errorFallback = 'Não foi possível concluir a consulta.',
  children,
}: ResultPanelProps) {
  if (loading) return <LoadingState title={loadingTitle} description={loadingDescription} />;
  if (error) {
    return <ErrorState message={getErrorMessage(error, errorFallback)} onRetry={onRetry} />;
  }
  if (idle) return <EmptyState icon={idleIcon} title={idleTitle} description={idleDescription} />;
  if (isEmpty) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return <>{children}</>;
}
