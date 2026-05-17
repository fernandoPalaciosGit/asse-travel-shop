import type { Airport } from '@asse/shared-kernel';
import type { TripType } from './TripType';

export type ValidationFailure =
  | 'origin-missing'
  | 'destination-missing'
  | 'depart-date-missing'
  | 'return-date-missing'
  | 'return-date-not-after-depart'
  | 'same-origin-destination';

export interface SearchQueryInput {
  origin: Airport | null;
  destination: Airport | null;
  departDate: string;
  returnDate: string;
  tripType: TripType;
  adults: number;
  children: number;
  infants: number;
}

export class SearchQuery {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly departDate: string;
  readonly returnDate: string | undefined;
  readonly tripType: TripType;
  readonly adults: number;
  readonly children: number;
  readonly infants: number;

  private constructor(input: {
    origin: Airport;
    destination: Airport;
    departDate: string;
    returnDate: string | undefined;
    tripType: TripType;
    adults: number;
    children: number;
    infants: number;
  }) {
    this.origin = input.origin;
    this.destination = input.destination;
    this.departDate = input.departDate;
    this.returnDate = input.returnDate;
    this.tripType = input.tripType;
    this.adults = input.adults;
    this.children = input.children;
    this.infants = input.infants;
    Object.freeze(this);
  }

  static validate(
    input: SearchQueryInput,
  ): { ok: true; query: SearchQuery } | { ok: false; failures: ValidationFailure[] } {
    const failures: ValidationFailure[] = [];

    if (!input.origin) failures.push('origin-missing');
    if (!input.destination) failures.push('destination-missing');
    if (!input.departDate) failures.push('depart-date-missing');

    if (input.tripType === 'round-trip') {
      if (!input.returnDate) {
        failures.push('return-date-missing');
      } else if (input.departDate && input.returnDate <= input.departDate) {
        failures.push('return-date-not-after-depart');
      }
    }

    if (
      input.origin &&
      input.destination &&
      input.origin.iataCode === input.destination.iataCode
    ) {
      failures.push('same-origin-destination');
    }

    if (failures.length > 0) return { ok: false, failures };

    return {
      ok: true,
      query: new SearchQuery({
        origin: input.origin!,
        destination: input.destination!,
        departDate: input.departDate,
        returnDate: input.tripType === 'round-trip' ? input.returnDate : undefined,
        tripType: input.tripType,
        adults: input.adults,
        children: input.children,
        infants: input.infants,
      }),
    };
  }

  toUrlParams(): URLSearchParams {
    const params = new URLSearchParams({
      origin: this.origin.iataCode,
      destination: this.destination.iataCode,
      departDate: this.departDate,
      adults: String(this.adults),
      children: String(this.children),
      infants: String(this.infants),
      tripType: this.tripType,
    });

    // INV-08: returnDate MUST NOT appear for one-way
    if (this.tripType === 'round-trip' && this.returnDate) {
      params.set('returnDate', this.returnDate);
    }

    return params;
  }
}
