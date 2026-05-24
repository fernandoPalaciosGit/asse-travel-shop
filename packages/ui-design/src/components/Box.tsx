import type { ElementType, HTMLAttributes } from 'react';

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
}

export function Box({ as: Component = 'div', className = '', ...props }: BoxProps) {
  return <Component className={className} {...props} />;
}
