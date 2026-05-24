import { useCallback } from 'react';
import { useBffClient, type Airport } from '@asse/shared-kernel';

export function useAutocompleteService() {
  const http = useBffClient();

  return useCallback(
    (term: string, signal?: AbortSignal): Promise<Airport[]> => {
      if (term.length < 2) return Promise.resolve([]);
      return http.get<Airport[]>('/api/locations/suggest', { queryAirport: term }, signal);
    },
    [http]
  );
}
