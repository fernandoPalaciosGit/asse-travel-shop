import { useLocationInputState } from '../hooks/useLocationInputState';
import { useSearchFormContext } from '../providers/SearchFormProvider';
import { AutocompleteInput } from '../../autocomplete/AutocompleteInput';
import { AutocompleteSuggestions } from '../../autocomplete/AutocompleteSuggestions';

interface LocationFieldProps {
  field: 'origin' | 'destination';
  label: string;
  placeholder?: string;
}

export function LocationField({ field, label, placeholder }: LocationFieldProps) {
  const { fieldFailures } = useSearchFormContext();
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
    <div className="relative">
      <AutocompleteInput
        label={label}
        placeholder={placeholder ?? 'Type an airport or city...'}
        value={inputText}
        inputRef={inputRef}
        onInputChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        errors={fieldFailures[field]}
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
