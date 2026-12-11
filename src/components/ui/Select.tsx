import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  optionalLabel?: string;
  helperText?: string;
  surface?: 'lowest' | 'surface';
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    label,
    optionalLabel,
    helperText,
    surface = 'lowest',
    className = '',
    children,
    ...rest
  },
  ref
) {
  const bgClass = surface === 'surface' ? 'bg-light-surface' : 'bg-light-surface-container-lowest';

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="font-label text-label-md text-brand-navy">
            {label}
          </label>
          {optionalLabel && (
            <span className="font-label text-label-sm text-light-on-surface-variant">{optionalLabel}</span>
          )}
        </div>
      )}
      <select
        ref={ref}
        id={id}
        className={`w-full min-w-0 rounded-DEFAULT border border-light-outline-variant ${bgClass} px-gutter-md py-2.5 font-body text-body-md text-brand-navy transition-colors focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none ${className}`.trim()}
        {...rest}
      >
        {children}
      </select>
      {helperText && <p className="font-body text-label-sm text-light-on-surface-variant">{helperText}</p>}
    </div>
  );
});
