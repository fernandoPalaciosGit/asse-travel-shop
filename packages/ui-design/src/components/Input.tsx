import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, ...props }, ref) => (
    <input
      ref={ref}
      className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 bg-input
        ${error
          ? 'border-critical-50 focus-visible:ring-critical-50'
          : 'border-border focus-visible:ring-primary'
        } ${className}`}
      {...props}
    />
  ),
);

Input.displayName = 'Input';
