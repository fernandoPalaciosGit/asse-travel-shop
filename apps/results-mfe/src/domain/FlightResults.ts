import type { FlightOffer } from './FlightOffer';
import { comparePrice } from './Price';

export interface FilterCriteria {
  maxPrice?: number;
  airlines?: string[];
  maxDurationMinutes?: number;
  maxStops?: number;
}

export type SortOrder = 'price-asc' | 'duration-asc' | 'depart-asc';

export class FlightResults {
  private readonly offers: ReadonlyArray<FlightOffer>;

  private constructor(offers: ReadonlyArray<FlightOffer>) {
    this.offers = Object.freeze([...offers]);
    Object.freeze(this);
  }

  static fromOffers(offers: FlightOffer[]): FlightResults {
    return new FlightResults(offers);
  }

  all(): ReadonlyArray<FlightOffer> {
    return this.offers;
  }

  isEmpty(): boolean {
    return this.offers.length === 0;
  }

  count(): number {
    return this.offers.length;
  }

  /** Returns a derived copy — never mutates internal state (INV-05) */
  filter(criteria: FilterCriteria): ReadonlyArray<FlightOffer> {
    return this.offers.filter((offer) => {
      if (criteria.maxPrice !== undefined && offer.price.amount > criteria.maxPrice) {
        return false;
      }

      if (criteria.airlines && criteria.airlines.length > 0) {
        if (!criteria.airlines.includes(offer.airline.code)) return false;
      }

      if (criteria.maxDurationMinutes !== undefined) {
        const totalDuration = offer.itineraries.reduce((sum, it) => sum + it.durationMinutes, 0);
        if (totalDuration > criteria.maxDurationMinutes) return false;
      }

      if (criteria.maxStops !== undefined) {
        const maxSegments = Math.max(...offer.itineraries.map((it) => it.segments.length));
        const stops = maxSegments - 1;
        if (stops > criteria.maxStops) return false;
      }

      return true;
    });
  }

  /** Returns a sorted copy — never mutates internal state (INV-05) */
  sort(order: SortOrder): ReadonlyArray<FlightOffer> {
    const copy = [...this.offers];

    switch (order) {
      case 'price-asc':
        return copy.sort((a, b) => comparePrice(a.price, b.price));

      case 'duration-asc':
        return copy.sort((a, b) => {
          const durationA = a.itineraries.reduce((sum, it) => sum + it.durationMinutes, 0);
          const durationB = b.itineraries.reduce((sum, it) => sum + it.durationMinutes, 0);
          return durationA - durationB;
        });

      case 'depart-asc':
        return copy.sort((a, b) => {
          const departA = a.itineraries[0]?.segments[0]?.schedule.departAt ?? '';
          const departB = b.itineraries[0]?.segments[0]?.schedule.departAt ?? '';
          return departA.localeCompare(departB);
        });
    }
  }
}
