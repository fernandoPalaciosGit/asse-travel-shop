import { Router } from 'express';
import { locationSuggestQuerySchema } from '../schemas/locationSchema.js';
import { suggestAirports } from '../adapters/iataAirports.js';

export const locationsRouter = Router();
const MAX_SUGGESTIONS = 5;

locationsRouter.get('/suggest', (req, res) => {
  const parsed = locationSuggestQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const suggestions = suggestAirports(parsed.data.queryAirport, MAX_SUGGESTIONS);
  res.json(suggestions);
});
