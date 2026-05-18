import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useBffClient } from '@asse/shared-kernel';
import { FlightResults } from '../../../domain/FlightResults';
import type { SearchCriteria } from '../../../domain/parseSearchCriteria';
import { createFlightService } from '../services/flightService';

const flightSearchKeys = {
  byCriteria: (criteria: SearchCriteria) => ['flights', 'search', criteria] as const,
};

export function useResults(criteria: SearchCriteria | null) {
  const http = useBffClient();
  const service = useMemo(() => createFlightService(http), [http]);

  const {
    data: flightResults,
    isLoading,
    isError,
  } = useQuery({
    queryKey: flightSearchKeys.byCriteria(criteria!),
    queryFn: () => service.search(criteria!),
    select: (offers) => FlightResults.fromOffers(offers),
    enabled: criteria !== null,
    staleTime: 2 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return { flightResults, isLoading, isError };
}
