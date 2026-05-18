import { PassengerCount } from './PassengerCount';
import type { ISearchQuery } from './SearchQuery';

export type ValidationFailure =
  | 'origin-missing'
  | 'destination-missing'
  | 'depart-date-missing'
  | 'return-date-missing'
  | 'return-date-not-after-depart'
  | 'same-origin-destination'
  | 'invalid-passenger-count';

declare const _validatedBrand: unique symbol;
export type ValidatedSearchInput = ISearchQuery & { readonly [_validatedBrand]: void };

export class SearchQueryValidator {
  static validate(
    input: ISearchQuery
  ): { ok: true; value: ValidatedSearchInput } | { ok: false; failures: ValidationFailure[] } {
    const failures: ValidationFailure[] = [];

    if (!input.origin?.iataCode) failures.push('origin-missing');
    if (!input.destination?.iataCode) failures.push('destination-missing');
    if (!input.departDate) failures.push('depart-date-missing');

    if (input.tripType === 'round-trip') {
      if (!input.returnDate) {
        failures.push('return-date-missing');
      } else if (input.departDate && input.returnDate <= input.departDate) {
        failures.push('return-date-not-after-depart');
      }
    }

    if (
      input.origin?.iataCode &&
      input.destination?.iataCode &&
      input.origin.iataCode === input.destination.iataCode
    ) {
      failures.push('same-origin-destination');
    }

    if (!PassengerCount.create(input.passengers).ok) {
      failures.push('invalid-passenger-count');
    }

    if (failures.length > 0) return { ok: false, failures };

    return { ok: true, value: input as ValidatedSearchInput };
  }
}
