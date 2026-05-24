import type { HTMLAttributes } from 'react';

type Direction = 'row' | 'col' | 'row-reverse' | 'col-reverse';
type Align = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
type Gap = '0' | '1' | '1.5' | '2' | '3' | '4' | '5' | '6' | '8' | '10' | '12';

const dirMap: Record<Direction, string> = {
  row: 'flex-row', col: 'flex-col',
  'row-reverse': 'flex-row-reverse', 'col-reverse': 'flex-col-reverse',
};
const alignMap: Record<Align, string> = {
  start: 'items-start', center: 'items-center', end: 'items-end',
  stretch: 'items-stretch', baseline: 'items-baseline',
};
const justifyMap: Record<Justify, string> = {
  start: 'justify-start', center: 'justify-center', end: 'justify-end',
  between: 'justify-between', around: 'justify-around', evenly: 'justify-evenly',
};
const gapMap: Record<Gap, string> = {
  '0': 'gap-0', '1': 'gap-1', '1.5': 'gap-1.5', '2': 'gap-2', '3': 'gap-3',
  '4': 'gap-4', '5': 'gap-5', '6': 'gap-6', '8': 'gap-8', '10': 'gap-10', '12': 'gap-12',
};

export interface FlexProps extends HTMLAttributes<HTMLDivElement> {
  direction?: Direction;
  align?: Align;
  justify?: Justify;
  gap?: Gap;
  wrap?: boolean;
}

export function Flex({
  direction = 'row',
  align,
  justify,
  gap,
  wrap,
  className = '',
  ...props
}: FlexProps) {
  const classes = [
    'flex',
    dirMap[direction],
    align && alignMap[align],
    justify && justifyMap[justify],
    gap && gapMap[gap],
    wrap && 'flex-wrap',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes} {...props} />;
}
