export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: 'primary' | 'success';
  size?: 'sm' | 'md';
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'primary',
  size = 'md',
  label = 'Progress',
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const heightClass = size === 'sm' ? 'h-2' : 'h-2.5';
  const fillClass = tone === 'success' ? 'bg-light-success' : 'bg-light-primary';

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full ${heightClass} rounded-full bg-light-surface-container-high overflow-hidden`}
    >
      <div
        className={`h-full rounded-full ${fillClass} transition-all duration-surface-enter`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
