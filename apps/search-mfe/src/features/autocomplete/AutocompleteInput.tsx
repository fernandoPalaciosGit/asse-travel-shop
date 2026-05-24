import { useId } from 'react';
import type { RefObject } from 'react';
import { Input, Label } from '@asse/ui-components';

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
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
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
    </div>
  );
}
