export interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  valueTone?: 'navy' | 'primary' | 'success' | 'warning' | 'error';
  sublabelTone?: 'muted' | 'primary' | 'success' | 'warning' | 'error';
  radius?: 'lg' | 'xl';
}

const VALUE_TONES = {
  navy: 'text-brand-navy',
  primary: 'text-light-primary',
  success: 'text-light-success',
  warning: 'text-light-warning',
  error: 'text-light-error',
};

const SUBLABEL_TONES = {
  muted: 'text-light-on-surface-variant',
  primary: 'text-light-primary',
  success: 'text-light-success',
  warning: 'text-light-warning',
  error: 'text-light-error',
};

export function KpiCard({
  label,
  value,
  sublabel,
  valueTone = 'navy',
  sublabelTone = 'muted',
  radius = 'lg',
}: KpiCardProps) {
  const radiusClass = radius === 'xl' ? 'rounded-xl' : 'rounded-lg';

  return (
    <div
      className={`h-full bg-light-surface-container-lowest border border-light-outline-variant ${radiusClass} p-gutter-md shadow-sm flex flex-col justify-between gap-1.5`}
    >
      <span className="font-label text-label-sm text-light-on-surface-variant leading-snug">
        {label}
      </span>
      <div className="flex flex-col gap-0.5">
        <span className={`font-headline text-headline-md tabular-nums ${VALUE_TONES[valueTone]}`}>
          {value}
        </span>
        <span className={`font-body text-label-sm ${SUBLABEL_TONES[sublabelTone]}`}>
          {sublabel}
        </span>
      </div>
    </div>
  );
}
