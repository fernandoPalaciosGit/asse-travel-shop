import airportsData from '../data/airports.json' with { type: 'json' };

interface AirportRecord {
  iataCode: string;
  airportName: string;
  cityName: string;
  countryName: string;
  countryCode: string;
  rank: number;
}

interface Airport {
  iataCode: string;
  displayName: string;
}

const airports = airportsData as AirportRecord[];

function toAirport(record: AirportRecord): Airport {
  return {
    iataCode: record.iataCode,
    displayName: `${record.cityName} (${record.iataCode}) — ${record.airportName}`,
  };
}

function matchesTerm(record: AirportRecord, term: string): boolean {
  const t = term.toLowerCase();
  return (
    record.iataCode.toLowerCase().includes(t) ||
    record.cityName.toLowerCase().includes(t) ||
    record.airportName.toLowerCase().includes(t)
  );
}

export function suggestAirports(term: string, limit: number): Airport[] {
  if (term.length < 2) return [];

  return airports
    .filter((record) => matchesTerm(record, term))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map(toAirport);
}
