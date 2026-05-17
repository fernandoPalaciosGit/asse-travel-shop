import { Router } from 'express';
import { flightSearchBodySchema } from '../schemas/flightSchema.js';
import { searchFlights } from '../adapters/internalFlights.js';

export const flightsRouter = Router();

flightsRouter.post('/search', (req, res) => {
  const parsed = flightSearchBodySchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { data } = parsed;

  if (data.tripType === 'round-trip' && !data.returnDate) {
    res.status(400).json({ error: 'returnDate is required for round-trip' });
    return;
  }

  if (data.tripType === 'one-way' && data.returnDate) {
    res.status(400).json({ error: 'returnDate must not be provided for one-way trip' });
    return;
  }

  const offers = searchFlights(data);
  res.json(offers);
});
