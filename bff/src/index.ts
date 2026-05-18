import express from 'express';
import cors from 'cors';
import { locationsRouter } from './routes/locations.js';
import { flightsRouter } from './routes/flights.js';

const app = express();
const PORT = parseInt(process.env['PORT'] ?? '3003', 10);

app.use(cors());
app.use(express.json());

app.use('/api/locations', locationsRouter);
app.use('/api/flights', flightsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`BFF listening on http://localhost:${PORT}`);
}).on('error', (err: NodeJS.ErrnoException) => {
  console.error(`  Run: lsof -ti :${PORT} | xargs kill -9`);
  process.exit(1);
});
