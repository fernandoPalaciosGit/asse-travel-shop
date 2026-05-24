import type { HTMLAttributes } from 'react';

type Gap = '0' | '1' | '1.5' | '2' | '3' | '4' | '5' | '6' | '8' | '10' | '12';

const gapMap: Record<Gap, string> = {
  '0': 'gap-0', '1': 'gap-1', '1.5': 'gap-1.5', '2': 'gap-2', '3': 'gap-3',
  '4': 'gap-4', '5': 'gap-5', '6': 'gap-6', '8': 'gap-8', '10': 'gap-10', '12': 'gap-12',
};

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: Gap;
}

export function Stack({ gap = '4', className = '', ...props }: StackProps) {
  return <div className={`flex flex-col ${gapMap[gap]} ${className}`} {...props} />;
}
