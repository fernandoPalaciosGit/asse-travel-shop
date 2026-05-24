import { useId } from 'react';
import type { Airport } from '@asse/shared-kernel';
import { useAutocompleteSuggestions } from './hooks/useAutocompleteSuggestions';

interface AutocompleteSuggestionsProps {
  label: string;
  inputText: string;
  selectedValue: Airport;
  onSelect: (airport: Airport) => void;
}

export function AutocompleteSuggestions({
  label,
  inputText,
  selectedValue,
  onSelect,
}: AutocompleteSuggestionsProps) {
  const id = useId();
  const { suggestions, isFetching } = useAutocompleteSuggestions(inputText);

  return (
    <div className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-md border border-border bg-background shadow-lg">
      {isFetching && (
        <div className="px-3 py-2 text-sm text-muted-foreground" aria-live="polite">
          Loading...
        </div>
      )}
      {suggestions.length > 0 && (
        <ul
          id={id}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="max-h-60 overflow-y-auto py-1"
        >
          {suggestions.map((airport) => (
            <li
              key={airport.iataCode}
              role="option"
              aria-selected={selectedValue.iataCode === airport.iataCode}
              onMouseDown={() => onSelect(airport)}
              className={`cursor-pointer px-3 py-2 text-sm transition-colors hover:bg-muted ${
                selectedValue.iataCode === airport.iataCode
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground'
              }`}
            >
              <span className="font-semibold">{airport.iataCode}</span>
              <span className="ml-2 text-muted-foreground">{airport.displayName}</span>
            </li>
          ))}
        </ul>
      )}
      {suggestions.length === 0 && !isFetching && inputText.length >= 2 && (
        <div role="status" aria-live="polite" className="px-3 py-2 text-sm text-muted-foreground">
          No airports found
        </div>
      )}
    </div>
  );
}
