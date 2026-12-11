import type { HTMLAttributes } from 'react';

export interface MaterialIconProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  filled?: boolean;
}

export function MaterialIcon({ name, filled = false, className = '', style, ...rest }: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`.trim()}
      style={filled ? { fontVariationSettings: "'FILL' 1", ...style } : style}
      aria-hidden="true"
      {...rest}
    >
      {name}
    </span>
  );
}
