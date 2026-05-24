import { Button } from '@asse/ui-components';

interface PassengerFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function PassengerField({ id, label, value, onChange, min = 0, max }: PassengerFieldProps) {
  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1);

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          className="h-8 w-8 rounded-full border border-border p-0 text-lg leading-none"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          −
        </Button>
        <span
          id={id}
          aria-live="polite"
          className="w-4 text-center text-sm font-semibold tabular-nums"
        >
          {value}
        </span>
        <Button
          type="button"
          variant="ghost"
          className="h-8 w-8 rounded-full border border-border p-0 text-lg leading-none"
          onClick={increment}
          disabled={max !== undefined && value >= max}
          aria-label={`Increase ${label}`}
        >
          +
        </Button>
      </div>
    </div>
  );
}
