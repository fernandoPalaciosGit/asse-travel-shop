import { PassengerCount } from './PassengerCount';
import type { ISearchQuery } from './SearchQuery';

type ValidationFailure =
  | 'origin-missing'
  | 'destination-missing'
  | 'depart-date-missing'
  | 'return-date-missing'
  | 'return-date-not-after-depart'
  | 'same-origin-destination'
  | 'invalid-passenger-count';

type FieldName = keyof ISearchQuery;

export type ValidationSuccess = { ok: true; value: ISearchQuery };
export type ValidationError = {
  ok: false;
  failures: Partial<Record<FieldName, ValidationFailure[]>>;
};

export class SearchQueryValidator {
  static validate(input: ISearchQuery): ValidationSuccess | ValidationError {
    const failures: Partial<Record<FieldName, ValidationFailure[]>> = {};

    if (!input.origin?.iataCode) {
      failures.origin = ['origin-missing'];
    }

    if (!input.destination?.iataCode) {
      failures.destination = ['destination-missing'];
    } else if (input.origin?.iataCode && input.origin.iataCode === input.destination.iataCode) {
      failures.destination = ['same-origin-destination'];
    }

    if (!input.departDate) {
      failures.departDate = ['depart-date-missing'];
    }

    if (input.tripType === 'round-trip') {
      if (!input.returnDate) {
        failures.returnDate = ['return-date-missing'];
      } else if (input.departDate && input.returnDate <= input.departDate) {
        failures.returnDate = ['return-date-not-after-depart'];
      }
    }

    if (!PassengerCount.create(input.passengers).ok) {
      failures.passengers = ['invalid-passenger-count'];
    }

    if (Object.keys(failures).length === 0) return { ok: true, value: input };

    return { ok: false, failures };
  }
}
