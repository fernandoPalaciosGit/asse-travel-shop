import type { Airport } from '../types/Airport.js';

export interface SearchRequestedPayload {
  origin: Airport;
  destination: Airport;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripType: 'one-way' | 'round-trip';
}

export interface SearchValidatedPayload {
  query: SearchRequestedPayload;
}

export interface SearchFailedPayload {
  failures: string[];
}

export interface ResultsLoadedPayload {
  count: number;
  origin: string;
  destination: string;
}

export interface ResultsEmptyPayload {
  origin: string;
  destination: string;
}

export interface FilterAppliedPayload {
  maxPrice?: number;
  airlines?: string[];
  maxDurationMinutes?: number;
  maxStops?: number;
}

export interface SortChangedPayload {
  order: 'price-asc' | 'duration-asc' | 'depart-asc';
}

export interface AsseEventMap {
  SearchRequested: SearchRequestedPayload;
  SearchValidated: SearchValidatedPayload;
  SearchFailed: SearchFailedPayload;
  ResultsLoaded: ResultsLoadedPayload;
  ResultsEmpty: ResultsEmptyPayload;
  FilterApplied: FilterAppliedPayload;
  SortChanged: SortChangedPayload;
}
