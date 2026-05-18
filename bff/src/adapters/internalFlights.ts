interface FlightSearchInput {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripType: 'one-way' | 'round-trip';
}

interface FlightOffer {
  id: string;
  price: Price;
  itineraries: Itinerary[];
  airline: Airline;
}

interface Segment {
  origin: string;
  destination: string;
  flightNumber: string;
  durationMinutes: number;
}

interface Itinerary {
  segments: Segment[];
}

interface Price {
  amount: number;
  currency: 'EUR';
}

interface Airline {
  code: string;
  name: string;
  logoUrl?: string;
}

export function searchFlights(input: FlightSearchInput): FlightOffer[] {
  // TODO: API integration with real flight data provider
    return [{
      id: 'offer1',
      price: { amount: 9999, currency: 'EUR' },
      itineraries: [],
      airline: { code: 'AA', name: 'American Airlines' },
    }];
  }
