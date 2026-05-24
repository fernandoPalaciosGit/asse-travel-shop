import { useQuery } from '@tanstack/react-query';
import { useAutocompleteService } from '../services/useAutocompleteService';

const autocompleteKeys = {
  byTerm: (term: string) => ['locations', 'suggest', term.trim().toUpperCase()] as const,
};

export function useAutocompleteSuggestions(queryTerm: string) {
  const suggestAirport = useAutocompleteService();

  const { data: suggestions = [], isFetching } = useQuery({
    queryKey: autocompleteKeys.byTerm(queryTerm),
    queryFn: ({ signal }) => suggestAirport(queryTerm, signal),
    enabled: queryTerm.length >= 2,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return { suggestions, isFetching };
}
