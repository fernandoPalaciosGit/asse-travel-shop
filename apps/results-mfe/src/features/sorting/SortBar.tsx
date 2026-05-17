import type { SortOrder } from '../../domain/FlightResults';

interface SortBarProps {
  order: SortOrder;
  onChange: (order: SortOrder) => void;
}

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'price-asc', label: 'Cheapest first' },
  { value: 'duration-asc', label: 'Shortest first' },
  { value: 'depart-asc', label: 'Earliest departure' },
];

export function SortBar({ order, onChange }: SortBarProps) {
  return (
    <div role="group" aria-label="Sort results">
      <span>Sort by:</span>
      {SORT_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={order === option.value}
          onClick={() => onChange(option.value)}
          style={{
            fontWeight: order === option.value ? 'bold' : 'normal',
            marginLeft: '8px',
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
