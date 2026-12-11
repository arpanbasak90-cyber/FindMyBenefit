import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  cardStyle?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, cardStyle = false, className = '', ...rest },
  ref
) {
  const wrapperClass = cardStyle
    ? 'flex items-center gap-gutter-sm p-gutter-md rounded-DEFAULT border border-light-outline-variant hover:border-brand-violet cursor-pointer'
    : 'inline-flex items-center gap-2 cursor-pointer';

  return (
    <label className={wrapperClass}>
      <input
        ref={ref}
        type="checkbox"
        className={`rounded-sm text-light-primary focus:ring-brand-violet ${className}`.trim()}
        {...rest}
      />
      <span className="font-body text-body-sm text-brand-navy">{label}</span>
    </label>
  );
});
