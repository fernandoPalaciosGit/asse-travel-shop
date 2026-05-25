import { z } from 'zod';
import { TRIP_TYPES } from '../types/TripType';

const iataCode = z.string().regex(/^[A-Z]{3}$/);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const searchUrlSchema = z
  .object({
    origin: iataCode,
    destination: iataCode,
    departDate: isoDate,
    returnDate: isoDate.optional(),
    tripType: z.enum(TRIP_TYPES),
    adults: z.coerce.number().int().min(1),
    children: z.coerce.number().int().min(0).default(0),
    infants: z.coerce.number().int().min(0).default(0),
  })
  .refine((d) => d.tripType !== 'round-trip' || d.returnDate !== undefined, {
    path: ['returnDate'],
    message: 'returnDate required for round-trip',
  })
  .refine((d) => d.tripType !== 'round-trip' || d.returnDate! > d.departDate, {
    path: ['returnDate'],
    message: 'returnDate must be after departDate',
  })
  .refine((d) => d.tripType !== 'one-way' || d.returnDate === undefined, {
    path: ['returnDate'],
    message: 'returnDate must not be present for one-way (INV-08)',
  });

export type SearchUrlParams = z.infer<typeof searchUrlSchema>;
