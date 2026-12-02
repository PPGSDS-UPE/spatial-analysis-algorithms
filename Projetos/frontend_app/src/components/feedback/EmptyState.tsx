import type { IconName } from '@uigovpe/components';
import { Icon, Typography } from '@uigovpe/components';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
};

export function EmptyState({ icon = 'search_off', title, description, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <Icon icon={icon} size="large" className="empty-state__icon" aria-hidden="true" />
      <Typography variant="h5">{title}</Typography>
      {description && (
        <Typography variant="p" size="sm" className="supporting-text">
          {description}
        </Typography>
      )}
      {children}
    </div>
  );
}
