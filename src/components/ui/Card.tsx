import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'elevated' | 'interactive' | 'low' | 'ai' | 'navy';

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: 'bg-light-surface-container-lowest border border-light-outline-variant shadow-sm',
  elevated: 'bg-light-surface-container-lowest border border-light-outline-variant shadow-md',
  interactive:
    'bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-brand-violet transition-colors duration-state-change ease-state-change',
  low: 'bg-light-surface-container-low border border-light-outline-variant',
  ai: 'bg-light-surface-container-lowest border-2 border-brand-violet shadow-sm',
  navy: 'bg-brand-navy text-brand-white shadow-sm',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-3',
  md: 'p-gutter-md',
  lg: 'p-gutter-lg',
  xl: 'p-gutter-xl',
};

const RADIUS_CLASSES = {
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
};

export function Card({
  variant = 'default',
  padding = 'lg',
  radius = 'xl',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`${CARD_VARIANTS[variant]} ${RADIUS_CLASSES[radius]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
