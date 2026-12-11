import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'icon' | 'inverted' | 'success' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-light-primary text-light-on-primary hover:bg-primary-40 active:bg-primary-30 focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-offset-2 shadow-sm',
  secondary:
    'bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:bg-primary-95 hover:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-offset-2',
  tertiary:
    'text-brand-navy hover:bg-primary-95 hover:text-light-primary focus-visible:ring-2 focus-visible:ring-brand-violet',
  icon:
    'bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:bg-primary-95 hover:text-light-primary hover:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet',
  inverted:
    'bg-brand-white text-brand-navy hover:bg-primary-95 focus-visible:ring-2 focus-visible:ring-primary-80 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy shadow-sm',
  success:
    'bg-light-success text-light-on-success hover:opacity-95 focus-visible:ring-2 focus-visible:ring-light-success',
  danger:
    'bg-light-error-container text-light-on-error-container hover:opacity-90 focus-visible:ring-2 focus-visible:ring-light-error',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-label-sm',
  md: 'px-gutter-md py-2.5 text-label-md',
  lg: 'px-gutter-lg py-3 text-label-lg',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-gutter-sm rounded-DEFAULT font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const sizeClass = variant === 'icon' ? 'w-10 h-10 p-0' : SIZE_CLASSES[size];
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: LinkButtonProps) {
  const sizeClass = variant === 'icon' ? 'w-10 h-10 p-0' : SIZE_CLASSES[size];
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <Link
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Link>
  );
}
