import { Typography } from '@uigovpe/components';
import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__copy">
        <Typography variant="h1" fontWeight="bold">
          {title}
        </Typography>
        {description && (
          <Typography variant="p" size="sm" className="page-description">
            {description}
          </Typography>
        )}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}
