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
    <>
      {isFetching && <span aria-live="polite">Loading...</span>}
      {suggestions.length > 0 && (
        <ul id={id} role="listbox" aria-label={`${label} suggestions`}>
          {suggestions.map((airport) => (
            <li
              key={airport.iataCode}
              role="option"
              aria-selected={selectedValue.iataCode === airport.iataCode}
              onMouseDown={() => onSelect(airport)}
              style={{ cursor: 'pointer', padding: '4px 8px' }}
            >
              <strong>{airport.iataCode}</strong> — {airport.displayName}
            </li>
          ))}
        </ul>
      )}
      {suggestions.length === 0 && !isFetching && inputText.length >= 2 && (
        <div role="status" aria-live="polite">
          No airports found
        </div>
      )}
    </>
  );
}
