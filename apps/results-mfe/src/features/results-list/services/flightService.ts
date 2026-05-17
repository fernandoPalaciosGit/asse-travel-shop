import type { HttpClient } from '@asse/shared-kernel';
import type { FlightOffer } from '../../../domain/FlightOffer';
import type { SearchCriteria } from '../../../domain/parseSearchCriteria';

export function createFlightService(http: HttpClient) {
  return {
    search(criteria: SearchCriteria): Promise<FlightOffer[]> {
      return http.post<FlightOffer[]>('/api/flights/search', criteria);
    },
  };
}
