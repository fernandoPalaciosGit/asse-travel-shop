const AIRLINES = [
  { code: 'IB', name: 'Iberia', logoUrl: 'https://logos.example.com/IB.png' },
  { code: 'VY', name: 'Vueling', logoUrl: 'https://logos.example.com/VY.png' },
  { code: 'BA', name: 'British Airways', logoUrl: 'https://logos.example.com/BA.png' },
  { code: 'AF', name: 'Air France', logoUrl: 'https://logos.example.com/AF.png' },
  { code: 'LH', name: 'Lufthansa', logoUrl: 'https://logos.example.com/LH.png' },
  { code: 'KL', name: 'KLM', logoUrl: 'https://logos.example.com/KL.png' },
  { code: 'U2', name: 'easyJet', logoUrl: 'https://logos.example.com/U2.png' },
  { code: 'FR', name: 'Ryanair', logoUrl: 'https://logos.example.com/FR.png' },
] as const;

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

interface Schedule {
  departAt: string;
  arriveAt: string;
}

interface Segment {
  origin: string;
  destination: string;
  flightNumber: string;
  durationMinutes: number;
  schedule: Schedule;
}

interface Itinerary {
  segments: Segment[];
  durationMinutes: number;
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

interface FlightOffer {
  id: string;
  price: Price;
  itineraries: Itinerary[];
  airline: Airline;
}

/** FNV-1a 32-bit hash for deterministic seeding */
function fnv1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = (hash * 16777619) >>> 0;
  }
  return hash;
}

/** Pseudo-random number generator seeded from FNV hash */
function createRng(seed: number) {
  let state = seed;
  return () => {
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    state = state >>> 0;
    return state / 0xffffffff;
  };
}

function buildItinerary(
  origin: string,
  destination: string,
  date: string,
  airlineCode: string,
  index: number,
  rng: () => number,
): Itinerary {
  const baseHour = 6 + Math.floor(rng() * 14);
  const baseMin = Math.floor(rng() * 4) * 15;
  const durationMinutes = 60 + Math.floor(rng() * 360);

  const departAt = new Date(`${date}T${String(baseHour).padStart(2, '0')}:${String(baseMin).padStart(2, '0')}:00Z`);
  const arriveAt = new Date(departAt.getTime() + durationMinutes * 60 * 1000);

  const flightNumber = `${airlineCode}${1000 + index * 37 + Math.floor(rng() * 100)}`;

  const segment: Segment = {
    origin,
    destination,
    flightNumber,
    durationMinutes,
    schedule: {
      departAt: departAt.toISOString(),
      arriveAt: arriveAt.toISOString(),
    },
  };

  return { segments: [segment], durationMinutes };
}

export function searchFlights(input: FlightSearchInput): FlightOffer[] {
  const seed = fnv1a(JSON.stringify(input));
  const rng = createRng(seed);

  // Between 3 and 8 offers
  const count = 3 + Math.floor(rng() * 6);
  const offers: FlightOffer[] = [];

  for (let i = 0; i < count; i++) {
    const airlineIndex = Math.floor(rng() * AIRLINES.length);
    const airline = AIRLINES[airlineIndex]!;
    const basePrice = 50 + Math.floor(rng() * 450);
    const pricePerPax = basePrice + i * Math.floor(rng() * 30);
    const totalPrice = pricePerPax * (input.adults + input.children * 0.75 + input.infants * 0.1);

    const outbound = buildItinerary(input.origin, input.destination, input.departDate, airline.code, i, rng);

    const itineraries: Itinerary[] =
      input.tripType === 'round-trip' && input.returnDate
        ? [outbound, buildItinerary(input.destination, input.origin, input.returnDate, airline.code, i + 100, rng)]
        : [outbound];

    offers.push({
      id: `${seed.toString(16)}-${i}`,
      price: { amount: Math.round(totalPrice * 100) / 100, currency: 'EUR' },
      itineraries,
      airline: { code: airline.code, name: airline.name, logoUrl: airline.logoUrl },
    });
  }

  return offers;
}
