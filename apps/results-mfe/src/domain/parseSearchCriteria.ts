import type { TripType } from '@asse/shared-kernel';

const IATA_REGEX = /^[A-Z]{3}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface SearchCriteria {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripType: TripType;
}

/** Canonical parser — returns null if any required param is missing or invalid (INV-06, INV-08) */
export function parseSearchCriteria(params: URLSearchParams): SearchCriteria | null {
  const origin = params.get('origin') ?? '';
  const destination = params.get('destination') ?? '';
  const departDate = params.get('departDate') ?? '';
  const returnDate = params.get('returnDate') ?? '';
  const adults = parseInt(params.get('adults') ?? '', 10);
  const children = parseInt(params.get('children') ?? '0', 10);
  const infants = parseInt(params.get('infants') ?? '0', 10);
  const tripType = params.get('tripType') as TripType | null;

  if (!IATA_REGEX.test(origin)) return null;
  if (!IATA_REGEX.test(destination)) return null;
  if (!ISO_DATE_REGEX.test(departDate)) return null;
  if (isNaN(adults) || adults < 1) return null;
  if (isNaN(children) || children < 0) return null;
  if (isNaN(infants) || infants < 0) return null;
  if (tripType !== 'one-way' && tripType !== 'round-trip') return null;

  if (tripType === 'round-trip') {
    if (!returnDate || !ISO_DATE_REGEX.test(returnDate)) return null;
    if (returnDate <= departDate) return null;
  }

  // INV-08: returnDate must not be present for one-way
  if (tripType === 'one-way' && returnDate !== undefined) return null;

  return {
    origin,
    destination,
    departDate,
    returnDate,
    adults,
    children,
    infants,
    tripType,
  };
}
