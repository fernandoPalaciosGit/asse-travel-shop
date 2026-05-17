import type { Price } from './Price';
import type { Itinerary } from './Itinerary';
import type { Airline } from './Airline';

export interface FlightOffer {
  readonly id: string;
  readonly price: Price;
  readonly itineraries: ReadonlyArray<Itinerary>;
  readonly airline: Airline;
}
