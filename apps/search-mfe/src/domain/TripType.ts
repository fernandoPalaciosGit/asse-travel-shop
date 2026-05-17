export type TripType = 'one-way' | 'round-trip';

export const TRIP_TYPES: readonly TripType[] = ['one-way', 'round-trip'];

export function isTripType(value: unknown): value is TripType {
  return TRIP_TYPES.includes(value as TripType);
}
