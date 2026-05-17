import { useState, useCallback } from 'react';
import type { Airport } from '@asse/shared-kernel';
import type { TripType } from '../../../domain/TripType';
import { SearchQuery } from '../../../domain/SearchQuery';
import type { SearchQueryInput } from '../../../domain/SearchQuery';

export interface SearchFormState {
  origin: Airport | null;
  destination: Airport | null;
  departDate: string;
  returnDate: string;
  tripType: TripType;
  adults: number;
  children: number;
  infants: number;
}

const initialState: SearchFormState = {
  origin: null,
  destination: null,
  departDate: '',
  returnDate: '',
  tripType: 'round-trip',
  adults: 1,
  children: 0,
  infants: 0,
};

export function useSearchForm() {
  const [formState, setFormState] = useState<SearchFormState>(initialState);

  const setField = useCallback(
    <K extends keyof SearchFormState>(field: K, value: SearchFormState[K]) => {
      setFormState((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const isValid = useCallback((): boolean => {
    const input: SearchQueryInput = { ...formState };
    const result = SearchQuery.validate(input);
    return result.ok;
  }, [formState]);

  const handleSubmit = useCallback(() => {
    const input: SearchQueryInput = { ...formState };
    const result = SearchQuery.validate(input);

    if (!result.ok) {
      console.error(result.failures)
    }

    const params = result.query.toUrlParams();
    window.location.assign(`/results?${params.toString()}`);
  }, [formState]);

  return { formState, setField, isValid, handleSubmit };
}
