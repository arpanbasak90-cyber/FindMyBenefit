import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral' | 'navy';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  primary: 'bg-primary-95 text-light-primary',
  secondary: 'bg-secondary-95 text-brand-navy',
  success: 'bg-light-success-container text-light-on-success-container',
  warning: 'bg-light-warning-container text-light-on-warning-container',
  error: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
  navy: 'bg-brand-navy text-brand-white',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  mono?: boolean;
  children: ReactNode;
}

export function Badge({
  variant = 'primary',
  mono = false,
  className = '',
  children,
  ...rest
}: BadgeProps) {
  const fontClass = mono ? 'font-mono text-mono-sm tabular-nums' : 'font-label text-label-sm';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${BADGE_CLASSES[variant]} ${fontClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </span>
  );
}
