import { Loading, Typography } from '@uigovpe/components';

type LoadingStateProps = {
  title: string;
  description?: string;
};

/** Estado de carregamento para operações longas (consultas DATASUS e geração de mapas). */
export function LoadingState({ title, description }: LoadingStateProps) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loading />
      <Typography variant="p" fontWeight="medium">
        {title}
      </Typography>
      {description && (
        <Typography variant="p" size="sm" className="supporting-text">
          {description}
        </Typography>
      )}
    </div>
  );
}
