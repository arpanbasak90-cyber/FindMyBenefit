import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  optionalLabel?: string;
  helperText?: string;
  errorText?: string;
  leadingIcon?: ReactNode;
  trailingSlot?: ReactNode;
  surface?: 'lowest' | 'surface';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    optionalLabel,
    helperText,
    errorText,
    leadingIcon,
    trailingSlot,
    surface = 'lowest',
    className = '',
    ...rest
  },
  ref
) {
  const bgClass = surface === 'surface' ? 'bg-light-surface' : 'bg-light-surface-container-lowest';
  const leftPad = leadingIcon ? 'pl-10' : 'px-gutter-md';
  const rightPad = trailingSlot ? 'pr-11' : 'pr-gutter-md';

  return (
    <div className="flex flex-col gap-1.5 w-full min-w-0">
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
      <div className="relative min-w-0">
        {leadingIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-light-on-surface-variant">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          className={`w-full min-w-0 rounded-DEFAULT border transition-colors ${
            errorText ? 'border-light-error' : 'border-light-outline-variant'
          } ${bgClass} ${leftPad} ${rightPad} py-2.5 font-body text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none ${className}`.trim()}
          {...rest}
        />
        {trailingSlot && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{trailingSlot}</div>
        )}
      </div>
      {errorText && (
        <p className="font-body text-body-sm text-light-error" role="alert">
          {errorText}
        </p>
      )}
      {!errorText && helperText && (
        <p className="font-body text-label-sm text-light-on-surface-variant">{helperText}</p>
      )}
    </div>
  );
});
