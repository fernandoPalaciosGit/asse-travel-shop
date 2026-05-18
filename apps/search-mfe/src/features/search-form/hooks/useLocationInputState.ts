import { useState, useEffect, useRef } from 'react';
import { useDebounce, type Airport } from '@asse/shared-kernel';
import { useSearchFormContext } from '../providers/SearchFormProvider';

const useQueryText = (airportName: string) => {
  const [queryText, setQueryText] = useState<string>(airportName);
  const scheduleQuery = useDebounce(setQueryText, 300);

  return { queryText, setQueryText: scheduleQuery };
};

export function useLocationInputState(field: 'origin' | 'destination') {
  const inputRef = useRef<HTMLInputElement>(null);
  const { formState, setField } = useSearchFormContext();
  const airport = formState[field];
  const [isOpen, setIsOpen] = useState(false); // visibilidad del dropdown
  const [inputText, setInputText] = useState(airport.displayName); // actualiza local inmediatamente
  const { queryText, setQueryText } = useQueryText(airport.displayName); // sincronización con la API + delay

  // re-sync when airport changes externally (e.g. form reset)
  useEffect(() => {
    setInputText(airport.displayName);
    setQueryText(airport.displayName);
    setIsOpen(false);
  }, [airport.displayName, setQueryText, setInputText]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setInputText(newValue);
    setQueryText(newValue);
    setIsOpen(newValue.length >= 2);
  }

  function handleSelect(selected: Airport) {
    setInputText(selected.displayName);
    setQueryText(selected.displayName);
    setIsOpen(false);
    setField(field, selected);
    inputRef.current?.focus();
  }

  function handleBlur() {
    setTimeout(() => setIsOpen(false), 150);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') setIsOpen(false);
  }

  return {
    inputText,
    queryText,
    isOpen,
    inputRef,
    selectedValue: airport,
    handleInputChange,
    handleSelect,
    handleBlur,
    handleKeyDown,
  };
}
