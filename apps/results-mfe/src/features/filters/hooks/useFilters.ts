import { useState, useCallback } from 'react';
import type { FilterCriteria } from '../../../domain/FlightResults';

export function useFilters() {
  const [criteria, setCriteria] = useState<FilterCriteria>({});

  const applyFilter = useCallback(
    (updates: FilterCriteria) => {
      const next = { ...criteria, ...updates };
      setCriteria(next);
    },
    [criteria]
  );

  const resetFilters = useCallback(() => {
    setCriteria({});
  }, []);

  return { criteria, applyFilter, resetFilters };
}
