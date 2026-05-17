import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useBffClient, type Airport } from '@asse/shared-kernel';
import { createAutocompleteService } from '../services/autocompleteService';

function useDebounce(value: string, delayMs: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

const autocompleteKeys = {
  byTerm: (term: string) => ['locations', 'suggest', term.trim().toUpperCase()] as const,
};

export function useAutocomplete(term: string) {
  const http = useBffClient();
  const service = useMemo(() => createAutocompleteService(http), [http]);
  const debouncedTerm = useDebounce(term, 300);

  const { data: suggestions = [], isFetching } = useQuery({
    queryKey: autocompleteKeys.byTerm(debouncedTerm),
    queryFn: (): Promise<Airport[]> => service.suggest(debouncedTerm),
    enabled: debouncedTerm.length >= 2,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return { suggestions, isFetching };
}
