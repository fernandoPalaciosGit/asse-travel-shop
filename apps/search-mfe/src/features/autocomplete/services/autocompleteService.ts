import type { HttpClient, Airport } from '@asse/shared-kernel';

export function createAutocompleteService(http: HttpClient) {
  return {
    suggest(term: string): Promise<Airport[]> {
      if (term.length < 2) return Promise.resolve([]);
      return http.get<Airport[]>('/api/locations/suggest', { q: term });
    },
  };
}
