import { useLocationInputState } from '../hooks/useLocationInputState';
import { AutocompleteInput } from '../../autocomplete/AutocompleteInput';
import { AutocompleteSuggestions } from '../../autocomplete/AutocompleteSuggestions';

interface LocationFieldProps {
  field: 'origin' | 'destination';
  label: string;
  placeholder?: string;
}

export function LocationField({ field, label, placeholder }: LocationFieldProps) {
  const {
    inputText,
    queryText,
    isOpen,
    inputRef,
    selectedValue,
    handleInputChange,
    handleSelect,
    handleBlur,
    handleKeyDown,
  } = useLocationInputState(field);

  return (
    <div style={{ position: 'relative' }}>
      <AutocompleteInput
        label={label}
        placeholder={placeholder ?? 'Type an airport or city...'}
        value={inputText}
        inputRef={inputRef}
        onInputChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <AutocompleteSuggestions
          label={label}
          inputText={queryText}
          selectedValue={selectedValue}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
