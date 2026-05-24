import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-primary text-primary-foreground hover:enabled:bg-primary-70 disabled:bg-primary-30 disabled:text-primary-10',
  secondary:
    'border border-primary bg-transparent text-primary hover:enabled:bg-primary-10 disabled:border-primary-30 disabled:text-primary-30',
  ghost:
    'bg-transparent text-foreground hover:enabled:bg-muted disabled:text-muted-foreground',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', className = '', ...props }, ref) => (
    <button
      ref={ref}
      className={`inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
