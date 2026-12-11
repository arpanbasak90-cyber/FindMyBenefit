import type { ReactNode } from 'react';
import { MaterialIcon } from './MaterialIcon';

export interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function EmptyState({ icon, title, description, actions }: EmptyStateProps) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
      <span className="w-14 h-14 rounded-full bg-primary-95 text-light-primary flex items-center justify-center">
        <MaterialIcon name={icon} className="text-headline-md" />
      </span>
      <div className="max-w-md flex flex-col gap-1">
        <h3 className="font-headline text-headline-sm text-brand-navy">{title}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap justify-center gap-gutter-sm">{actions}</div>}
    </div>
  );
}
