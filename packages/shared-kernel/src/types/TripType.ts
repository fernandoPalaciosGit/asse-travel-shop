export type TripType = 'one-way' | 'round-trip';

export const TRIP_TYPES = ['one-way', 'round-trip'] as const satisfies TripType[];

export function isTripType(value: unknown): value is TripType {
  return TRIP_TYPES.includes(value as TripType);
}
