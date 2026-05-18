import type { Airport, TripType } from '@asse/shared-kernel';
import { PassengerCount, type IPassengerCount } from './PassengerCount';
import type { ValidatedSearchInput } from './SearchQueryValidator';

export interface ISearchQuery {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly departDate: string;
  readonly returnDate: string | undefined;
  readonly tripType: TripType;
  readonly passengers: IPassengerCount;
}

export class SearchQuery implements ISearchQuery {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly departDate: string;
  readonly returnDate: string | undefined;
  readonly tripType: TripType;
  readonly passengers: PassengerCount;

  private constructor(input: {
    origin: Airport;
    destination: Airport;
    departDate: string;
    returnDate: string | undefined;
    tripType: TripType;
    passengers: PassengerCount;
  }) {
    this.origin = input.origin;
    this.destination = input.destination;
    this.departDate = input.departDate;
    this.returnDate = input.returnDate;
    this.tripType = input.tripType;
    this.passengers = input.passengers;
    Object.freeze(this);
  }

  static create(validated: ValidatedSearchInput): SearchQuery {
    const passengersResult = PassengerCount.create(validated.passengers);
    if (!passengersResult.ok)
      throw new Error('Invariant: ValidatedSearchInput has invalid passengers');

    return new SearchQuery({
      origin: validated.origin,
      destination: validated.destination,
      departDate: validated.departDate,
      returnDate: validated.tripType === 'round-trip' ? validated.returnDate : undefined,
      tripType: validated.tripType,
      passengers: passengersResult.value,
    });
  }
}
