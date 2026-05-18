import airportsData from '../data/airports.json' with { type: 'json' };

interface AirportRecord {
  iataCode: string;
  airportName: string;
  cityName: string;
  countryName: string;
  countryCode: string;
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

export function suggestAirports(term: string, limit = 5): Airport[] {
  if (term.length < 2) return [];

  const results: Array<{ rank: number; airport: Airport }> = [];

  for (let i = 0; i < airports.length; i++) {
    const record = airports[i]!;
    results.push({ rank: i, airport: toAirport(record) });
  }

  return results
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map((r) => r.airport);
}
