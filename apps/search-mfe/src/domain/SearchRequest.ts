import { searchUrlSchema } from '@asse/shared-kernel';
import type { ISearchQuery } from './SearchQuery';
import type { SearchQuery } from './SearchQuery';

const DEFAULT_SEARCH_REQUEST = {
  origin: { iataCode: '', displayName: '' },
  destination: { iataCode: '', displayName: '' },
  departDate: '',
  tripType: 'one-way',
  returnDate: undefined,
  passengers: {
    adults: 0,
    children: 0,
    infants: 0,
  },
} satisfies ISearchQuery;

export class SearchRequest {
  static fromSearchQuery(query: SearchQuery): URLSearchParams {
    const params = new URLSearchParams({
      origin: query.origin.iataCode,
      destination: query.destination.iataCode,
      departDate: query.departDate,
      adults: String(query.passengers.adults),
      children: String(query.passengers.children),
      infants: String(query.passengers.infants),
      tripType: query.tripType,
    });

    // INV-08: returnDate MUST NOT appear for one-way
    if (query.tripType === 'round-trip' && query.returnDate) {
      params.set('returnDate', query.returnDate);
    }

    return params;
  }

  static fromUrlParams(params: URLSearchParams): ISearchQuery {
    const raw = Object.fromEntries(params.entries());
    const parsed = searchUrlSchema.safeParse(raw);

    if (!parsed.success) {
      return DEFAULT_SEARCH_REQUEST;
    }

    const { infants, children, departDate, returnDate, adults, tripType, origin, destination } =
      parsed.data;

    return {
      origin: { iataCode: origin, displayName: '' },
      destination: { iataCode: destination, displayName: '' },
      departDate: departDate,
      returnDate: returnDate,
      tripType: tripType,
      passengers: {
        adults: adults,
        children: children,
        infants: infants,
      },
    };
  }
}
