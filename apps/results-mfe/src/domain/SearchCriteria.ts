import { searchUrlSchema } from '@asse/shared-kernel';
import type { TripType } from '@asse/shared-kernel';

export interface ISearchCriteria {
  readonly origin: string;
  readonly destination: string;
  readonly departDate: string;
  readonly returnDate: string | undefined;
  readonly tripType: TripType;
  readonly adults: number;
  readonly children: number;
  readonly infants: number;
}

export class SearchCriteria implements ISearchCriteria {
  origin: string;
  destination: string;
  departDate: string;
  returnDate: string | undefined;
  tripType: TripType;
  adults: number;
  children: number;
  infants: number;

  private constructor(data: {
    origin: string;
    destination: string;
    departDate: string;
    returnDate: string | undefined;
    tripType: TripType;
    adults: number;
    children: number;
    infants: number;
  }) {
    this.origin = data.origin;
    this.destination = data.destination;
    this.departDate = data.departDate;
    this.returnDate = data.returnDate;
    this.tripType = data.tripType;
    this.adults = data.adults;
    this.children = data.children;
    this.infants = data.infants;
    Object.freeze(this);
  }

  static fromUrlParams(params: URLSearchParams): SearchCriteria | null {
    const raw = Object.fromEntries(params.entries());
    const result = searchUrlSchema.safeParse(raw);

    if (!result.success) return null;

    return new SearchCriteria({
      origin: result.data.origin,
      destination: result.data.destination,
      departDate: result.data.departDate,
      returnDate: result.data.returnDate,
      tripType: result.data.tripType,
      adults: result.data.adults,
      children: result.data.children,
      infants: result.data.infants,
    });
  }
}
