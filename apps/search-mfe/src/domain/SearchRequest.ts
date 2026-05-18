import type { TripType } from '@asse/shared-kernel';
import { isTripType } from '@asse/shared-kernel';
import type { ISearchQuery } from './SearchQuery';
import type { SearchQuery } from './SearchQuery';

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
    if (query.tripType === 'one-way' && query.returnDate) {
      params.set('returnDate', '');
    }

    return params;
  }

  static fromUrlParams(params: URLSearchParams): ISearchQuery {
    const tripType: TripType = isTripType(params.get('tripType'))
      ? (params.get('tripType') as TripType)
      : 'round-trip';

    // DEFAULT FORM STATE
    return {
      origin: { iataCode: params.get('origin') ?? '', displayName: '' },
      destination: { iataCode: params.get('destination') ?? '', displayName: '' },
      departDate: params.get('departDate') ?? '',
      returnDate: params.get('returnDate') ?? undefined,
      tripType,
      passengers: {
        adults: Number(params.get('adults') ?? 1),
        children: Number(params.get('children') ?? 0),
        infants: Number(params.get('infants') ?? 0),
      },
    };
  }
}
