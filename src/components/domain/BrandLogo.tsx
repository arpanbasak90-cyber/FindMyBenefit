import { Link } from 'react-router-dom';
import { MaterialIcon } from '@/components/ui';

export interface BrandLogoProps {
  to?: string;
  variant?: 'light-surface' | 'dark-surface';
  size?: 'sm' | 'md';
  subtitle?: string;
}

export function BrandLogo({
  to = '/',
  variant = 'light-surface',
  size = 'sm',
  subtitle,
}: BrandLogoProps) {
  const boxSize = size === 'md' ? 'w-9 h-9' : 'w-8 h-8';
  const boxStyle =
    variant === 'dark-surface'
      ? 'bg-secondary-20 text-primary-80'
      : 'bg-brand-navy text-brand-white';
  const iconColor = variant === 'dark-surface' ? '' : 'text-primary-80';
  const textClass =
    variant === 'dark-surface'
      ? 'font-headline text-title-md text-brand-white leading-tight'
      : size === 'md'
        ? 'font-headline text-headline-sm text-brand-navy tracking-tight'
        : 'font-headline text-title-md text-brand-navy';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet rounded-DEFAULT"
    >
      <span className={`${boxSize} rounded-DEFAULT ${boxStyle} flex items-center justify-center shrink-0`}>
        <MaterialIcon name="auto_awesome" filled className={`text-title-md ${iconColor}`} />
      </span>
      <div className="flex flex-col">
        <span className={textClass}>FindMyBenefit</span>
        {subtitle && <span className="font-mono text-mono-sm text-primary-80">{subtitle}</span>}
      </div>
    </Link>
  );
}
