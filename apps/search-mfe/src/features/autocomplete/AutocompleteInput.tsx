import { useState, useRef, useId } from 'react';
import type { Airport } from '@asse/shared-kernel';
import { useAutocomplete } from './hooks/useAutocomplete';

interface AutocompleteInputProps {
  id?: string;
  label: string;
  placeholder?: string;
  value: Airport | null;
  onChange: (airport: Airport | null) => void;
}

export function AutocompleteInput({
  id,
  label,
  placeholder = 'Type an airport or city...',
  value,
  onChange,
}: AutocompleteInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;

  const [inputText, setInputText] = useState(value?.displayName ?? '');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { suggestions, isFetching } = useAutocomplete(inputText);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const text = e.target.value;
    setInputText(text);
    onChange(null);
    setIsOpen(text.length >= 2);
  }

  function handleSelect(airport: Airport) {
    setInputText(airport.displayName);
    onChange(airport);
    setIsOpen(false);
    inputRef.current?.focus();
  }

  function handleBlur() {
    // Delay to allow click on suggestion to fire first
    setTimeout(() => setIsOpen(false), 150);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <label htmlFor={inputId}>{label}</label>
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        value={inputText}
        placeholder={placeholder}
        onChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      {isFetching && <span aria-live="polite">Loading...</span>}
      {isOpen && suggestions.length > 0 && (
        <ul id={listboxId} role="listbox" aria-label={`${label} suggestions`}>
          {suggestions.map((airport) => (
            <li
              key={airport.iataCode}
              role="option"
              aria-selected={value?.iataCode === airport.iataCode}
              onMouseDown={() => handleSelect(airport)}
              style={{ cursor: 'pointer', padding: '4px 8px' }}
            >
              <strong>{airport.iataCode}</strong> — {airport.displayName}
            </li>
          ))}
        </ul>
      )}
      {isOpen && suggestions.length === 0 && !isFetching && inputText.length >= 2 && (
        <div role="status" aria-live="polite">
          No airports found
        </div>
      )}
    </div>
  );
}
