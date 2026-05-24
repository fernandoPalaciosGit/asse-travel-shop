import { z } from 'zod';
import type { ISearchQuery } from './SearchQuery';
import type { SearchQuery } from './SearchQuery';

const UrlParamsSchema = z.object({
  origin: z.string().default(''),
  destination: z.string().default(''),
  departDate: z.string().default(''),
  returnDate: z.string().optional(),
  tripType: z.enum(['one-way', 'round-trip']).default('round-trip'),
  adults: z.coerce.number().int().min(1).default(1),
  children: z.coerce.number().int().min(0).default(0),
  infants: z.coerce.number().int().min(0).default(0),
});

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
    const parsed = UrlParamsSchema.parse(raw);

    return {
      origin: { iataCode: parsed.origin, displayName: '' },
      destination: { iataCode: parsed.destination, displayName: '' },
      departDate: parsed.departDate,
      returnDate: parsed.returnDate,
      tripType: parsed.tripType,
      passengers: {
        adults: parsed.adults,
        children: parsed.children,
        infants: parsed.infants,
      },
    };
  }
}
