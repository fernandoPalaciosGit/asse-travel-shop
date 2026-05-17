import { z } from 'zod';

export const flightSearchBodySchema = z.object({
  origin: z.string().regex(/^[A-Z]{3}$/, 'Must be a 3-letter IATA code'),
  destination: z.string().regex(/^[A-Z]{3}$/, 'Must be a 3-letter IATA code'),
  departDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
  infants: z.number().int().min(0),
  tripType: z.enum(['one-way', 'round-trip']),
});

export type FlightSearchBody = z.infer<typeof flightSearchBodySchema>;
