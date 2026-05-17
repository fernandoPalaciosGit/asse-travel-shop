import airportsData from '../data/airports.json' assert { type: 'json' };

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

function rankMatch(record: AirportRecord, term: string): number {
  const t = term.toUpperCase();
  if (record.iataCode === t) return 4;
  if (record.iataCode.startsWith(t)) return 3;
  if (record.cityName.toUpperCase().startsWith(t)) return 2;
  if (record.airportName.toUpperCase().startsWith(t)) return 1;
  if (
    record.iataCode.includes(t) ||
    record.cityName.toUpperCase().includes(t) ||
    record.airportName.toUpperCase().includes(t)
  )
    return 0;
  return -1;
}

function toAirport(record: AirportRecord): Airport {
  return {
    iataCode: record.iataCode,
    displayName: `${record.cityName} (${record.iataCode}) — ${record.airportName}`,
  };
}

export function suggestAirports(term: string, limit = 5): Airport[] {
  if (term.length < 2) return [];

  const results: Array<{ rank: number; airport: Airport }> = [];

  for (const record of airports) {
    const rank = rankMatch(record, term);
    if (rank >= 0) {
      results.push({ rank, airport: toAirport(record) });
    }
  }

  return results
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map((r) => r.airport);
}
