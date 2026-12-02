import { Icon, Typography } from '@uigovpe/components';
import type { FormEvent, ReactNode } from 'react';

type FilterPanelProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onSubmit?: () => void;
};

export function FilterPanel({
  title = 'Filtros',
  description,
  children,
  footer,
  onSubmit,
}: FilterPanelProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.();
  }

  return (
    <form className="surface filter-panel" onSubmit={handleSubmit} noValidate>
      <div className="filter-panel__header">
        <div className="row">
          <Icon icon="tune" aria-hidden="true" />
          <Typography variant="h5">{title}</Typography>
        </div>
        {description && (
          <Typography variant="p" size="sm" className="supporting-text">
            {description}
          </Typography>
        )}
      </div>
      <div className="filter-panel__body">{children}</div>
      {footer && <div className="filter-panel__footer">{footer}</div>}
    </form>
  );
}
