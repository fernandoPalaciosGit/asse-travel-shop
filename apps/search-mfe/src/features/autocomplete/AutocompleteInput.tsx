import { useId } from 'react';
import type { RefObject } from 'react';
import { Input, Label } from '@asse/ui-design';
import { useTranslation } from '@asse/shared-kernel';

interface AutocompleteInputProps {
  label: string;
  placeholder: string;
  value: string;
  inputRef?: RefObject<HTMLInputElement>;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  errors: string[] | undefined;
}

export function AutocompleteInput({
  label,
  placeholder,
  value,
  inputRef,
  onInputChange,
  onBlur,
  onKeyDown,
  errors,
}: AutocompleteInputProps) {
  const id = useId();
  const t = useTranslation();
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
        autoComplete="off"
        onChange={onInputChange}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        error={!!errors?.length}
      />
      {errors?.map((error, index) => (
        <p key={index} className="text-xs text-critical-50">
          {t(`error.${error}`)}
        </p>
      ))}
    </div>
  );
}
