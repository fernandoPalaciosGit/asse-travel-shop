import { RefObject, useId } from 'react';

interface AutocompleteInputProps {
  label: string;
  placeholder: string;
  value: string;
  inputRef?: RefObject<HTMLInputElement>;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export function AutocompleteInput({
  label,
  placeholder,
  value,
  inputRef,
  onInputChange,
  onBlur,
  onKeyDown,
}: AutocompleteInputProps) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        value={value}
        placeholder={placeholder}
        onChange={onInputChange}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />
    </>
  );
}
