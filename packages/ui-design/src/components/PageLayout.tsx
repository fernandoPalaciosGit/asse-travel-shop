import type { HTMLAttributes, ReactNode } from 'react';

export interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function PageLayout({ className = '', children, ...props }: PageLayoutProps) {
  return (
    <div className={`min-h-screen bg-primary-50 p-4 ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
