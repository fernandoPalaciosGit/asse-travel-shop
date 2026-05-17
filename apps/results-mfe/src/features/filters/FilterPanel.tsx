import type { FilterCriteria } from '../../domain/FlightResults';

interface FilterPanelProps {
  criteria: FilterCriteria;
  onFilter: (updates: FilterCriteria) => void;
  onReset: () => void;
}

export function FilterPanel({ criteria, onFilter, onReset }: FilterPanelProps) {
  return (
    <aside aria-label="Filter results">
      <h2>Filters</h2>

      <div>
        <label htmlFor="maxPrice">Max price (EUR)</label>
        <input
          id="maxPrice"
          type="number"
          min={0}
          value={criteria.maxPrice ?? ''}
          onChange={(e) => {
            const val = e.target.value ? parseInt(e.target.value, 10) : undefined;
            onFilter({ maxPrice: val });
          }}
        />
      </div>

      <div>
        <label htmlFor="maxStops">Max stops</label>
        <select
          id="maxStops"
          value={criteria.maxStops ?? ''}
          onChange={(e) => {
            const val = e.target.value !== '' ? parseInt(e.target.value, 10) : undefined;
            onFilter({ maxStops: val });
          }}
        >
          <option value="">Any</option>
          <option value="0">Direct only</option>
          <option value="1">Up to 1 stop</option>
          <option value="2">Up to 2 stops</option>
        </select>
      </div>

      <button type="button" onClick={onReset}>
        Reset filters
      </button>
    </aside>
  );
}
