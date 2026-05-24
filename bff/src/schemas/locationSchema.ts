import { z } from 'zod';

export const locationSuggestQuerySchema = z.object({
  queryAirport: z.string().min(2, 'Query must be at least 2 characters'),
});

export type LocationSuggestQuery = z.infer<typeof locationSuggestQuerySchema>;
