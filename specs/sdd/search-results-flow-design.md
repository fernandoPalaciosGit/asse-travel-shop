# SDD Design — search-results-flow
# Project: asse-travel-shop

> Diseño técnico de la fase Search → Results del Travel Shop. Implementa los bounded contexts BC-001 (search-mfe), BC-002 (results-mfe) y BC-003 (shared-kernel) bajo FSD-lite, con BFF como única frontera de integración externa y URL query params como único bus cross-MFE.

---

## ADRs vigentes (no se reabren)

| ADR | Decisión consolidada |
|-----|---------------------|
| ADR-001 | Module Federation (Webpack/Vite plugin) sobre Turborepo + pnpm. Shell host, MFEs como remotes. |
| ADR-002 | Shell SSR con Next.js 14 App Router; MFEs CSR con React 18 + Vite. |
| ADR-003 | BFF (Node.js + Express) agrega microservicios internos y expone REST hacia los MFEs. |
| ADR-004 | El BFF es la **única** capa que toca fuentes externas. La ACL vive **en el BFF** (dataset IATA JSON estático para este desafío). Los MFEs solo conocen endpoints del BFF. |
| ADR-005 | FSD-lite: `domain/` (clases TS puras) + `features/<name>/{services,hooks,components}`. **Sin** ports, adapters formales ni use cases como clase. Los hooks **son** los use cases; TanStack Query **es** el repositorio. |

---

## Sección 1 — Configuración de Module Federation

### 1.1 Asignación de puertos (dev)

| App | Puerto | Rol |
|-----|--------|-----|
| `apps/shell` | `3000` | Host Next.js (SSR) |
| `apps/search-mfe` | `3001` | Remote Vite (CSR) |
| `apps/results-mfe` | `3002` | Remote Vite (CSR) |
| `bff` | `3003` | API REST (Node + Express) |

### 1.2 Variables de entorno para remotes

Las URLs de los remotes **nunca** se hardcodean en código. Se leen desde variables de entorno, con default a localhost en dev:

```
# apps/shell/.env.local
NEXT_PUBLIC_SEARCH_MFE_URL=http://localhost:3001
NEXT_PUBLIC_RESULTS_MFE_URL=http://localhost:3002
NEXT_PUBLIC_BFF_URL=http://localhost:3003

# apps/search-mfe/.env / results-mfe/.env
VITE_BFF_URL=http://localhost:3003
```

### 1.3 Vite federation — `search-mfe`

```ts
// apps/search-mfe/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'searchMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './SearchWidget': './src/SearchWidget.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^18.0.0' },
        '@asse/shared-kernel': { singleton: true },
      },
    }),
  ],
  server: { port: 3001, strictPort: true, cors: true },
  preview: { port: 3001, strictPort: true, cors: true },
  build: {
    target: 'esnext',
    modulePreload: false,
    cssCodeSplit: false,
  },
});
```

### 1.4 Vite federation — `results-mfe`

```ts
// apps/results-mfe/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'resultsMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './ResultsPage': './src/ResultsPage.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^18.0.0' },
        '@asse/shared-kernel': { singleton: true },
      },
    }),
  ],
  server: { port: 3002, strictPort: true, cors: true },
  preview: { port: 3002, strictPort: true, cors: true },
  build: {
    target: 'esnext',
    modulePreload: false,
    cssCodeSplit: false,
  },
});
```

### 1.5 Next.js federation — `shell`

Se usa `@module-federation/nextjs-mf` para que Next.js App Router pueda consumir remotes. El consumo se hace **solo en componentes cliente** (no en server components) — los MFEs son CSR.

```ts
// apps/shell/next.config.js
const NextFederationPlugin = require('@module-federation/nextjs-mf');

const SEARCH_MFE_URL = process.env.NEXT_PUBLIC_SEARCH_MFE_URL ?? 'http://localhost:3001';
const RESULTS_MFE_URL = process.env.NEXT_PUBLIC_RESULTS_MFE_URL ?? 'http://localhost:3002';

/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  webpack(config, { isServer }) {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'shell',
        remotes: {
          searchMfe: `searchMfe@${SEARCH_MFE_URL}/remoteEntry.js`,
          resultsMfe: `resultsMfe@${RESULTS_MFE_URL}/remoteEntry.js`,
        },
        shared: {
          react: { singleton: true, requiredVersion: false },
          'react-dom': { singleton: true, requiredVersion: false },
        },
        extraOptions: {
          exposePages: false,
          enableImageLoaderFix: true,
          enableUrlLoaderFix: true,
        },
      })
    );
    return config;
  },
};
```

### 1.6 Carga de remotes desde la Shell

Cada página de la Shell usa `next/dynamic` con `ssr: false` para cargar el remote como Client Component, envuelto en Suspense + ErrorBoundary (ver Sección 5.3).

```tsx
// apps/shell/app/page.tsx
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { RemoteErrorBoundary } from '@/components/RemoteErrorBoundary';

const SearchWidget = dynamic(
  () => import('searchMfe/SearchWidget').then((m) => m.default),
  { ssr: false, loading: () => <div data-testid="mfe-loading">Cargando buscador…</div> }
);

export default function HomePage() {
  return (
    <RemoteErrorBoundary remoteName="searchMfe">
      <Suspense fallback={<div data-testid="mfe-loading">Cargando buscador…</div>}>
        <SearchWidget />
      </Suspense>
    </RemoteErrorBoundary>
  );
}
```

---

## Sección 2 — Contratos del BFF

### 2.1 `GET /api/locations/suggest`

**Query params**

| Param | Tipo | Obligatorio | Notas |
|-------|------|-------------|-------|
| `q` | `string` | Sí | Mínimo 2 caracteres. Se hace `.trim().toUpperCase()` antes de filtrar. |

**Response** — `200 OK`

```ts
type Airport = {
  iataCode: string;   // 3 letras, mayúsculas
  displayName: string; // "Madrid (MAD) – Adolfo Suárez Madrid–Barajas"
};

type LocationSuggestResponse = Airport[]; // 0..5 elementos
```

**Reglas**
- Devuelve siempre array. `q` vacío o `< 2` chars → `[]` y `400 Bad Request` solo si el param falta del todo.
- Coincidencia por prefijo case-insensitive sobre `iataCode`, `cityName` y `airportName`.
- Trunca a 5 resultados (`INV-03`).
- Ordena por: match exacto IATA → match prefijo city → match prefijo airport.

**Origen de datos** — `bff/src/data/airports.json` filtrado por `bff/src/adapters/iataAirports.ts`.

### 2.2 `POST /api/flights/search`

**Request body**

```ts
type FlightSearchRequest = {
  origin: string;        // IATA, 3 letras
  destination: string;   // IATA, 3 letras
  departDate: string;    // ISO date YYYY-MM-DD
  returnDate?: string;   // ISO date, requerido si tripType === 'round-trip'
  adults: number;        // >= 1
  children: number;      // >= 0
  infants: number;       // >= 0
  tripType: 'one-way' | 'round-trip';
};
```

**Response** — `200 OK`

```ts
type Currency = 'EUR' | 'USD' | 'GBP';

type Price = { amount: number; currency: Currency };

type Schedule = { departAt: string; arriveAt: string }; // ISO 8601

type Segment = {
  origin: Airport;
  destination: Airport;
  schedule: Schedule;
  flightNumber: string;     // e.g. "IB3170"
  durationMinutes: number;  // duración del segmento
};

type Itinerary = {
  segments: Segment[];
  durationMinutes: number;  // duración total del itinerario
};

type Airline = {
  code: string;       // IATA airline, e.g. "IB"
  name: string;       // "Iberia"
  logoUrl?: string;   // opcional
};

type FlightOffer = {
  id: string;                 // uuid o id determinístico
  price: Price;
  itineraries: Itinerary[];   // 1 elemento (one-way) o 2 (round-trip)
  airline: Airline;
};

type FlightSearchResponse = FlightOffer[];
```

**Errores**

| Status | Caso |
|--------|------|
| `400` | Body inválido (Zod schema falla). |
| `502` | El adapter interno (mock) devuelve un error simulado. |
| `200` con `[]` | Sin ofertas — disparará `ResultsEmpty` en el MFE. |

**Origen de datos** — `bff/src/adapters/internalFlights.ts` genera mocks deterministas a partir del request (mismo input → misma respuesta), entre 0 y 12 ofertas.

### 2.3 `bff/src/data/airports.json` — forma mínima

```json
[
  {
    "iataCode": "MAD",
    "airportName": "Adolfo Suárez Madrid–Barajas",
    "cityName": "Madrid",
    "countryName": "Spain",
    "countryCode": "ES"
  }
]
```

> **Nota para implementación**: el dataset público completo (~7500 aeropuertos IATA) puede obtenerse de fuentes como `openflights/airports.dat` u OurAirports y normalizarse al shape de arriba. Se commitea al repo en `bff/src/data/airports.json` para evitar dependencias de runtime con APIs externas en esta fase del desafío.

---

## Sección 3 — Modelo de dominio (TypeScript)

### 3.1 BC-001 — `apps/search-mfe/src/domain/`

#### `Airport.ts` (re-exporta del shared kernel)

```ts
// apps/search-mfe/src/domain/Airport.ts
export type { Airport } from '@asse/shared-kernel';
```

#### `TripType.ts`

```ts
// apps/search-mfe/src/domain/TripType.ts
export type TripType = 'one-way' | 'round-trip';

export const isTripType = (v: unknown): v is TripType =>
  v === 'one-way' || v === 'round-trip';
```

#### `PassengerCount.ts`

```ts
// apps/search-mfe/src/domain/PassengerCount.ts
export type PassengerCountFields = {
  adults: number;
  children: number;
  infants: number;
};

export class PassengerCount {
  readonly adults: number;
  readonly children: number;
  readonly infants: number;

  private constructor(fields: PassengerCountFields) {
    this.adults = fields.adults;
    this.children = fields.children;
    this.infants = fields.infants;
  }

  // INV-04: adults >= 1, children >= 0, infants >= 0
  static create(fields: PassengerCountFields): PassengerCount {
    if (!Number.isInteger(fields.adults) || fields.adults < 1) {
      throw new Error('PassengerCount.adults must be an integer >= 1');
    }
    if (!Number.isInteger(fields.children) || fields.children < 0) {
      throw new Error('PassengerCount.children must be an integer >= 0');
    }
    if (!Number.isInteger(fields.infants) || fields.infants < 0) {
      throw new Error('PassengerCount.infants must be an integer >= 0');
    }
    return new PassengerCount(fields);
  }

  total(): number {
    return this.adults + this.children + this.infants;
  }
}
```

#### `DateRange.ts` (re-exporta del shared kernel)

```ts
// apps/search-mfe/src/domain/DateRange.ts
export type { DateRange } from '@asse/shared-kernel';
```

#### `SearchQuery.ts` (Aggregate Root)

```ts
// apps/search-mfe/src/domain/SearchQuery.ts
import type { Airport } from '@asse/shared-kernel';
import { PassengerCount } from './PassengerCount';
import type { TripType } from './TripType';

export type SearchQueryFields = {
  origin: Airport;
  destination: Airport;
  departDate: string;   // ISO YYYY-MM-DD
  returnDate?: string;  // ISO YYYY-MM-DD, undefined si one-way
  passengers: PassengerCount;
  tripType: TripType;
};

export type ValidationFailure =
  | 'origin-missing'
  | 'destination-missing'
  | 'depart-date-missing'
  | 'return-date-missing'
  | 'return-date-not-after-depart'
  | 'same-origin-destination';

export type ValidationResult =
  | { ok: true; query: SearchQuery }
  | { ok: false; failures: ValidationFailure[] };

export class SearchQuery {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly departDate: string;
  readonly returnDate?: string;
  readonly passengers: PassengerCount;
  readonly tripType: TripType;

  private constructor(fields: SearchQueryFields) {
    this.origin = fields.origin;
    this.destination = fields.destination;
    this.departDate = fields.departDate;
    this.returnDate = fields.returnDate;
    this.passengers = fields.passengers;
    this.tripType = fields.tripType;
  }

  // INV-01: todos los campos requeridos no vacíos y (one-way OR depart < return)
  static validate(input: Partial<SearchQueryFields>): ValidationResult {
    const failures: ValidationFailure[] = [];

    if (!input.origin?.iataCode) failures.push('origin-missing');
    if (!input.destination?.iataCode) failures.push('destination-missing');
    if (!input.departDate) failures.push('depart-date-missing');

    if (input.tripType === 'round-trip') {
      if (!input.returnDate) {
        failures.push('return-date-missing');
      } else if (input.departDate && input.returnDate <= input.departDate) {
        failures.push('return-date-not-after-depart');
      }
    }

    if (
      input.origin?.iataCode &&
      input.destination?.iataCode &&
      input.origin.iataCode === input.destination.iataCode
    ) {
      failures.push('same-origin-destination');
    }

    if (failures.length > 0 || !input.passengers || !input.tripType) {
      return { ok: false, failures };
    }

    return {
      ok: true,
      query: new SearchQuery({
        origin: input.origin!,
        destination: input.destination!,
        departDate: input.departDate!,
        returnDate: input.tripType === 'one-way' ? undefined : input.returnDate,
        passengers: input.passengers,
        tripType: input.tripType,
      }),
    };
  }

  // INV-08: returnDate NUNCA presente cuando one-way
  toUrlParams(): URLSearchParams {
    const params = new URLSearchParams();
    params.set('origin', this.origin.iataCode);
    params.set('destination', this.destination.iataCode);
    params.set('departDate', this.departDate);
    if (this.tripType === 'round-trip' && this.returnDate) {
      params.set('returnDate', this.returnDate);
    }
    params.set('adults', String(this.passengers.adults));
    params.set('children', String(this.passengers.children));
    params.set('infants', String(this.passengers.infants));
    params.set('tripType', this.tripType);
    return params;
  }
}
```

### 3.2 BC-002 — `apps/results-mfe/src/domain/`

#### `Airline.ts`

```ts
// apps/results-mfe/src/domain/Airline.ts
export type Airline = {
  readonly code: string;       // IATA airline
  readonly name: string;
  readonly logoUrl?: string;
};
```

#### `Schedule.ts`

```ts
// apps/results-mfe/src/domain/Schedule.ts
export type Schedule = {
  readonly departAt: string; // ISO 8601 con offset
  readonly arriveAt: string; // ISO 8601 con offset
};
```

#### `Duration.ts`

```ts
// apps/results-mfe/src/domain/Duration.ts
// Se representa siempre como minutos enteros. Las utilidades de formato
// (e.g. "2h 35m") viven en la capa de presentación, no en el dominio.
export type DurationMinutes = number;

export const formatDuration = (minutes: DurationMinutes): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
};
```

#### `Price.ts`

```ts
// apps/results-mfe/src/domain/Price.ts
import type { Currency } from '@asse/shared-kernel';

export type Price = {
  readonly amount: number;     // valor monetario
  readonly currency: Currency;
};

export const comparePrice = (a: Price, b: Price): number => {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot compare prices with different currencies: ${a.currency} vs ${b.currency}`);
  }
  return a.amount - b.amount;
};
```

#### `FlightOffer.ts`

```ts
// apps/results-mfe/src/domain/FlightOffer.ts
import type { Airport } from '@asse/shared-kernel';
import type { Airline } from './Airline';
import type { Price } from './Price';
import type { Schedule } from './Schedule';
import type { DurationMinutes } from './Duration';

export type Segment = {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly schedule: Schedule;
  readonly flightNumber: string;
  readonly durationMinutes: DurationMinutes;
};

export type Itinerary = {
  readonly segments: ReadonlyArray<Segment>;
  readonly durationMinutes: DurationMinutes;
};

export type FlightOffer = {
  readonly id: string;
  readonly price: Price;
  readonly itineraries: ReadonlyArray<Itinerary>; // 1 (one-way) | 2 (round-trip)
  readonly airline: Airline;
};
```

#### `FlightResults.ts` (Aggregate Root)

```ts
// apps/results-mfe/src/domain/FlightResults.ts
import type { FlightOffer } from './FlightOffer';
import { comparePrice } from './Price';

export type SortOrder = 'price-asc' | 'duration-asc' | 'depart-asc';

export type FilterCriteria = {
  maxPrice?: number;
  airlines?: ReadonlyArray<string>;     // códigos IATA airline
  maxDurationMinutes?: number;
  maxStops?: number;                    // segments per itinerary - 1
};

export class FlightResults {
  // INV-05: la lista interna NUNCA se muta por filter/sort. Es la única SoT.
  private readonly offers: ReadonlyArray<FlightOffer>;

  private constructor(offers: ReadonlyArray<FlightOffer>) {
    this.offers = offers;
  }

  static fromOffers(offers: ReadonlyArray<FlightOffer>): FlightResults {
    return new FlightResults(Object.freeze([...offers]));
  }

  get size(): number {
    return this.offers.length;
  }

  isEmpty(): boolean {
    return this.offers.length === 0;
  }

  all(): ReadonlyArray<FlightOffer> {
    return this.offers;
  }

  // Vista derivada — devuelve nuevo array, no muta el agregado
  filter(criteria: FilterCriteria): ReadonlyArray<FlightOffer> {
    return this.offers.filter((o) => {
      if (criteria.maxPrice != null && o.price.amount > criteria.maxPrice) return false;
      if (criteria.airlines?.length && !criteria.airlines.includes(o.airline.code)) return false;
      if (criteria.maxDurationMinutes != null) {
        const tooLong = o.itineraries.some((it) => it.durationMinutes > criteria.maxDurationMinutes!);
        if (tooLong) return false;
      }
      if (criteria.maxStops != null) {
        const tooManyStops = o.itineraries.some((it) => it.segments.length - 1 > criteria.maxStops!);
        if (tooManyStops) return false;
      }
      return true;
    });
  }

  // Vista derivada — devuelve nuevo array ordenado, no muta el agregado
  sort(order: SortOrder): ReadonlyArray<FlightOffer> {
    const copy = [...this.offers];
    switch (order) {
      case 'price-asc':
        copy.sort((a, b) => comparePrice(a.price, b.price));
        break;
      case 'duration-asc':
        copy.sort((a, b) => totalDuration(a) - totalDuration(b));
        break;
      case 'depart-asc':
        copy.sort((a, b) => firstDepart(a).localeCompare(firstDepart(b)));
        break;
    }
    return copy;
  }
}

const totalDuration = (o: FlightOffer): number =>
  o.itineraries.reduce((acc, it) => acc + it.durationMinutes, 0);

const firstDepart = (o: FlightOffer): string =>
  o.itineraries[0]?.segments[0]?.schedule.departAt ?? '';
```

### 3.3 BC-003 — `packages/shared-kernel/src/`

```ts
// packages/shared-kernel/src/types/Airport.ts
export type Airport = {
  readonly iataCode: string;    // 3 letras mayúsculas
  readonly displayName: string;
};
```

```ts
// packages/shared-kernel/src/types/Currency.ts
export type Currency = 'EUR' | 'USD' | 'GBP';
```

```ts
// packages/shared-kernel/src/types/DateRange.ts
export type DateRange = {
  readonly start: string; // ISO YYYY-MM-DD
  readonly end: string;   // ISO YYYY-MM-DD
};
```

```ts
// packages/shared-kernel/src/http/HttpClient.ts
export type HttpRequest = {
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
};

export interface HttpClient {
  request<T>(req: HttpRequest): Promise<T>;
}

// Implementación fetch-based, sin dependencias externas
export const createFetchHttpClient = (baseUrl: string): HttpClient => ({
  async request<T>(req: HttpRequest): Promise<T> {
    const url = req.url.startsWith('http') ? req.url : `${baseUrl}${req.url}`;
    const res = await fetch(url, {
      method: req.method ?? 'GET',
      headers: { 'content-type': 'application/json', ...req.headers },
      body: req.body !== undefined ? JSON.stringify(req.body) : undefined,
      signal: req.signal,
    });
    if (!res.ok) {
      throw new HttpError(res.status, await safeText(res));
    }
    return (await res.json()) as T;
  },
});

export class HttpError extends Error {
  constructor(public readonly status: number, public readonly body: string) {
    super(`HTTP ${status}: ${body}`);
  }
}

const safeText = (res: Response): Promise<string> =>
  res.text().catch(() => '');
```

---

## Sección 4 — Estrategia TanStack Query

### 4.1 Query key factories

```ts
// apps/search-mfe/src/features/autocomplete/services/queryKeys.ts
export const autocompleteKeys = {
  all: ['autocomplete'] as const,
  byTerm: (term: string) => [...autocompleteKeys.all, term.trim().toUpperCase()] as const,
};
```

```ts
// apps/results-mfe/src/features/results-list/services/queryKeys.ts
import type { FlightSearchRequest } from '@asse/shared-kernel';

export const flightSearchKeys = {
  all: ['flight-search'] as const,
  byCriteria: (c: FlightSearchRequest) =>
    [
      ...flightSearchKeys.all,
      c.origin,
      c.destination,
      c.departDate,
      c.returnDate ?? null,
      c.adults,
      c.children,
      c.infants,
      c.tripType,
    ] as const,
};
```

### 4.2 `useAutocompleteSuggestions`

```ts
// apps/search-mfe/src/features/autocomplete/hooks/useAutocompleteSuggestions.ts
import { useQuery } from '@tanstack/react-query';
import type { Airport } from '@asse/shared-kernel';
import { fetchLocationSuggestions } from '../services/locationService';
import { autocompleteKeys } from '../services/queryKeys';

const MIN_CHARS = 2;

export const useAutocompleteSuggestions = (rawTerm: string) => {
  const term = rawTerm.trim();
  return useQuery<Airport[]>({
    queryKey: autocompleteKeys.byTerm(term),
    queryFn: ({ signal }) => fetchLocationSuggestions(term, signal),
    enabled: term.length >= MIN_CHARS,    // INV-03 enforced server-side, this guard avoids noise
    staleTime: 5 * 60 * 1000,             // 5 min: dataset estático, alta tolerancia
    gcTime: 10 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
```

### 4.3 `useResults`

```ts
// apps/results-mfe/src/features/results-list/hooks/useResults.ts
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useBffClient } from '@asse/shared-kernel';
import { FlightResults } from '../../../domain/FlightResults';
import { createFlightService } from '../services/flightService';
import type { SearchCriteria } from '../../../domain/parseSearchCriteria';

const flightSearchKeys = {
  byCriteria: (c: SearchCriteria) => ['flights', 'search', c] as const,
};

export function useResults(criteria: SearchCriteria | null) {
  const http = useBffClient();
  const service = useMemo(() => createFlightService(http), [http]);

  const { data: flightResults, isLoading, isError } = useQuery({
    queryKey: flightSearchKeys.byCriteria(criteria!),
    queryFn: () => service.search(criteria!),
    select: (offers) => FlightResults.fromOffers(offers),
    enabled: criteria !== null,
    staleTime: 2 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return { flightResults, isLoading, isError };
}
```

### 4.4 Reglas generales

| Tema | Decisión |
|------|----------|
| Stale time autocomplete | 5 min — el dataset IATA es estático. |
| Stale time vuelos | 1 min — ofertas dinámicas. |
| `enabled` autocomplete | `term.length >= 2`. Evita el query con input vacío. |
| `enabled` resultados | `criteria !== null`. Si la URL es inválida ya hubo redirect. |
| Cancelación | Pasar `signal` desde `queryFn` al `HttpClient`. |
| Errores | `HttpError` propagado a la UI; ErrorBoundary específico de feature renderiza el estado. |
| Singleton del cliente | Un `QueryClient` por MFE, montado en su entry; no se comparte cross-MFE. |
| Reintentos | `retry: 1` para no amplificar fallos del BFF. |

---

## Sección 5 — Integración Cross-MFE

### 5.1 URL como único bus (INV-06)

| Param | Tipo | Obligatorio | Notas |
|-------|------|-------------|-------|
| `origin` | `string` (IATA) | Sí | `^[A-Z]{3}$` |
| `destination` | `string` (IATA) | Sí | `^[A-Z]{3}$`, distinto de `origin` |
| `departDate` | `string` (YYYY-MM-DD) | Sí | ISO date válida |
| `returnDate` | `string` (YYYY-MM-DD) | Solo si `tripType=round-trip` | INV-08: ausente en one-way |
| `adults` | `number` | Sí | `>= 1` |
| `children` | `number` | Sí | `>= 0` |
| `infants` | `number` | Sí | `>= 0` |
| `tripType` | `'one-way' \| 'round-trip'` | Sí | |

Parser canónico (vive en `results-mfe`):

```ts
// apps/results-mfe/src/features/results-list/services/urlCriteria.ts
import type { FlightSearchRequest } from '@asse/shared-kernel';

export const parseSearchCriteria = (
  search: URLSearchParams
): FlightSearchRequest | null => {
  const origin = search.get('origin');
  const destination = search.get('destination');
  const departDate = search.get('departDate');
  const tripType = search.get('tripType');
  const returnDate = search.get('returnDate') ?? undefined;
  const adults = Number(search.get('adults'));
  const children = Number(search.get('children'));
  const infants = Number(search.get('infants'));

  const iata = /^[A-Z]{3}$/;
  const date = /^\d{4}-\d{2}-\d{2}$/;

  if (!origin || !iata.test(origin)) return null;
  if (!destination || !iata.test(destination)) return null;
  if (origin === destination) return null;
  if (!departDate || !date.test(departDate)) return null;
  if (tripType !== 'one-way' && tripType !== 'round-trip') return null;
  if (tripType === 'round-trip') {
    if (!returnDate || !date.test(returnDate)) return null;
    if (returnDate <= departDate) return null;
  } else if (returnDate) {
    return null; // INV-08
  }
  if (!Number.isInteger(adults) || adults < 1) return null;
  if (!Number.isInteger(children) || children < 0) return null;
  if (!Number.isInteger(infants) || infants < 0) return null;

  return {
    origin, destination, departDate,
    returnDate: tripType === 'round-trip' ? returnDate : undefined,
    adults, children, infants, tripType,
  };
};
```

### 5.2 Patrón de montaje en la Shell

```tsx
// apps/shell/app/results/page.tsx
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { RemoteErrorBoundary } from '@/components/RemoteErrorBoundary';

const ResultsPage = dynamic(
  () => import('resultsMfe/ResultsPage').then((m) => m.default),
  { ssr: false, loading: () => <div data-testid="mfe-loading">Cargando resultados…</div> }
);

export default function ResultsRoute() {
  return (
    <RemoteErrorBoundary remoteName="resultsMfe">
      <Suspense fallback={<div data-testid="mfe-loading">Cargando resultados…</div>}>
        <ResultsPage />
      </Suspense>
    </RemoteErrorBoundary>
  );
}
```

### 5.3 ErrorBoundary para remotes

```tsx
// apps/shell/components/RemoteErrorBoundary.tsx
'use client';
import { Component, type ReactNode } from 'react';

type Props = { remoteName: string; children: ReactNode };
type State = { error: Error | null };

export class RemoteErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[shell] Remote "${this.props.remoteName}" failed:`, error);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" data-testid="remote-error">
          <p>No pudimos cargar este módulo. Reintentá en unos segundos.</p>
          <button onClick={() => this.setState({ error: null })}>Reintentar</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

### 5.4 Redirect en parámetros inválidos (R-02)

El MFE de Results decide en cliente. La shell no tiene visibilidad del dominio.

```tsx
// apps/results-mfe/src/ResultsPage.tsx
import { useEffect } from 'react';
import { parseSearchCriteria } from './features/results-list/services/urlCriteria';
import { useResults } from './features/results-list/hooks/useResults';

export default function ResultsPage() {
  const criteria = typeof window !== 'undefined'
    ? parseSearchCriteria(new URLSearchParams(window.location.search))
    : null;

  useEffect(() => {
    if (criteria === null && typeof window !== 'undefined') {
      window.location.replace('/');
    }
  }, [criteria]);

  const { data, isLoading, isError } = useResults(criteria);

  if (criteria === null) return null;
  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState />;
  if (!data || data.isEmpty()) return <EmptyState />;
  return <ResultsList results={data} />;
}
```

### 5.5 Navegación Search → Results

`search-mfe` no usa `next/router` (no lo tiene). Hace `window.location.assign(...)` para forzar full navigation a la Shell, que monta el otro MFE:

```ts
// apps/search-mfe/src/features/search-form/hooks/useSearchForm.ts (extracto)
const handleSubmit = () => {
  const input: SearchQueryInput = { ...formState };
  const result = SearchQuery.validate(input);

  if (!result.ok) return;

  const params = result.query.toUrlParams();
  window.location.assign(`/results?${params.toString()}`);
};
```

---

## Sección 6 — Estructura interna del BFF

### 6.1 Layout de archivos

```
bff/
├── src/
│   ├── index.ts                # bootstrap Express, registra rutas
│   ├── routes/
│   │   ├── locations.ts        # GET /api/locations/suggest
│   │   └── flights.ts          # POST /api/flights/search
│   ├── adapters/
│   │   ├── iataAirports.ts     # ACL: airports.json → Airport[]
│   │   └── internalFlights.ts  # mock determinístico → FlightOffer[]
│   ├── data/
│   │   └── airports.json       # dataset IATA (~7500)
│   └── schemas/
│       ├── locationSuggest.ts  # Zod schema para query params
│       └── flightSearch.ts     # Zod schema para body
├── package.json
└── tsconfig.json
```

### 6.2 Bootstrap Express

```ts
// bff/src/index.ts
import express from 'express';
import cors from 'cors';
import { locationsRouter } from './routes/locations';
import { flightsRouter } from './routes/flights';

const app = express();
app.use(cors({ origin: true, credentials: false }));
app.use(express.json());

app.use('/api/locations', locationsRouter);
app.use('/api/flights', flightsRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[bff] unhandled error:', err);
  res.status(500).json({ error: 'internal_error' });
});

const port = Number(process.env.PORT ?? 3003);
app.listen(port, () => console.log(`[bff] listening on :${port}`));
```

### 6.3 Route — `locations.ts`

```ts
// bff/src/routes/locations.ts
import { Router } from 'express';
import { z } from 'zod';
import { suggestAirports } from '../adapters/iataAirports';

const querySchema = z.object({
  q: z.string().min(0),
});

export const locationsRouter = Router();

locationsRouter.get('/suggest', (req, res) => {
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: 'invalid_query' });
  }
  const term = parsed.data.q.trim();
  if (term.length < 2) return res.status(200).json([]);
  return res.status(200).json(suggestAirports(term, 5));
});
```

### 6.4 Adapter — `iataAirports.ts`

```ts
// bff/src/adapters/iataAirports.ts
import airportsRaw from '../data/airports.json' assert { type: 'json' };

type RawAirport = {
  iataCode: string;
  airportName: string;
  cityName: string;
  countryName: string;
  countryCode: string;
};

export type Airport = {
  iataCode: string;
  displayName: string;
};

const ALL: ReadonlyArray<RawAirport> = airportsRaw as RawAirport[];

const toDomain = (r: RawAirport): Airport => ({
  iataCode: r.iataCode,
  displayName: `${r.cityName} (${r.iataCode}) – ${r.airportName}`,
});

export const suggestAirports = (term: string, limit: number): Airport[] => {
  const t = term.trim().toUpperCase();
  if (t.length < 2) return [];

  const scored: Array<{ rank: number; raw: RawAirport }> = [];
  for (const a of ALL) {
    if (a.iataCode === t) scored.push({ rank: 0, raw: a });
    else if (a.iataCode.startsWith(t)) scored.push({ rank: 1, raw: a });
    else if (a.cityName.toUpperCase().startsWith(t)) scored.push({ rank: 2, raw: a });
    else if (a.airportName.toUpperCase().startsWith(t)) scored.push({ rank: 3, raw: a });
    if (scored.length > 50) break; // corte de seguridad
  }

  return scored
    .sort((x, y) => x.rank - y.rank)
    .slice(0, limit)
    .map((s) => toDomain(s.raw));
};
```

### 6.5 Route — `flights.ts`

```ts
// bff/src/routes/flights.ts
import { Router } from 'express';
import { z } from 'zod';
import { searchFlights } from '../adapters/internalFlights';

const iata = /^[A-Z]{3}$/;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const bodySchema = z
  .object({
    origin: z.string().regex(iata),
    destination: z.string().regex(iata),
    departDate: z.string().regex(isoDate),
    returnDate: z.string().regex(isoDate).optional(),
    adults: z.number().int().min(1),
    children: z.number().int().min(0),
    infants: z.number().int().min(0),
    tripType: z.enum(['one-way', 'round-trip']),
  })
  .refine((b) => b.origin !== b.destination, { message: 'origin_eq_destination' })
  .refine(
    (b) => b.tripType === 'one-way' || (b.returnDate && b.returnDate > b.departDate),
    { message: 'invalid_return_date' }
  );

export const flightsRouter = Router();

flightsRouter.post('/search', (req, res) => {
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'invalid_body', issues: parsed.error.issues });
  }
  return res.status(200).json(searchFlights(parsed.data));
});
```

### 6.6 Adapter — `internalFlights.ts` (mock determinístico)

```ts
// bff/src/adapters/internalFlights.ts
import type { Airport } from './iataAirports';

type Currency = 'EUR' | 'USD' | 'GBP';

type Price = { amount: number; currency: Currency };
type Schedule = { departAt: string; arriveAt: string };
type Segment = {
  origin: Airport;
  destination: Airport;
  schedule: Schedule;
  flightNumber: string;
  durationMinutes: number;
};
type Itinerary = { segments: Segment[]; durationMinutes: number };
type Airline = { code: string; name: string };
type FlightOffer = {
  id: string;
  price: Price;
  itineraries: Itinerary[];
  airline: Airline;
};

type FlightSearchInput = {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripType: 'one-way' | 'round-trip';
};

const AIRLINES: Airline[] = [
  { code: 'IB', name: 'Iberia' },
  { code: 'VY', name: 'Vueling' },
  { code: 'FR', name: 'Ryanair' },
  { code: 'LH', name: 'Lufthansa' },
  { code: 'AF', name: 'Air France' },
];

// Hash determinístico simple para reproducir la misma respuesta ante el mismo input
const seed = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

const stubAirport = (code: string): Airport => ({
  iataCode: code,
  displayName: `${code} Airport`,
});

const itineraryOf = (
  from: string,
  to: string,
  date: string,
  airline: Airline,
  offset: number
): Itinerary => {
  const departHour = 6 + ((offset * 3) % 14);
  const durationMinutes = 90 + (offset * 17) % 240;
  const departAt = `${date}T${String(departHour).padStart(2, '0')}:00:00+00:00`;
  const arriveAt = new Date(new Date(departAt).getTime() + durationMinutes * 60_000).toISOString();
  const segment: Segment = {
    origin: stubAirport(from),
    destination: stubAirport(to),
    schedule: { departAt, arriveAt },
    flightNumber: `${airline.code}${1000 + offset}`,
    durationMinutes,
  };
  return { segments: [segment], durationMinutes };
};

export const searchFlights = (input: FlightSearchInput): FlightOffer[] => {
  const s = seed(JSON.stringify(input));
  const count = s % 13; // 0..12 — incluye caso vacío
  const offers: FlightOffer[] = [];
  for (let i = 0; i < count; i++) {
    const airline = AIRLINES[(s + i) % AIRLINES.length];
    const itineraries: Itinerary[] = [
      itineraryOf(input.origin, input.destination, input.departDate, airline, i),
    ];
    if (input.tripType === 'round-trip' && input.returnDate) {
      itineraries.push(itineraryOf(input.destination, input.origin, input.returnDate, airline, i + 7));
    }
    offers.push({
      id: `${airline.code}-${input.origin}-${input.destination}-${i}`,
      price: { amount: 50 + ((s + i * 37) % 600), currency: 'EUR' },
      itineraries,
      airline,
    });
  }
  return offers;
};
```

---

## Decisiones (ADR-style) tomadas en esta fase

### D-01 — `@module-federation/nextjs-mf` + `@originjs/vite-plugin-federation`
- **Contexto**: Shell es Next.js (Webpack); MFEs son Vite. Necesitamos interop.
- **Decisión**: Next usa `@module-federation/nextjs-mf`; Vite usa `@originjs/vite-plugin-federation`. Module Federation v1 protocol — suficiente para 2 remotes.
- **Alternativas rechazadas**:
  - **Migrar Shell a Vite**: pierde SSR nativo, contradice ADR-002.
  - **Migrar MFEs a Webpack/Rspack**: peor DX en este desafío; el plugin Vite está estable para exposes/consume básicos.
  - **Module Federation v2 (`@module-federation/enhanced`)**: feature creep; v1 cubre todo lo requerido.

### D-02 — Remotes consumidos como Client Components (`ssr: false`)
- **Contexto**: Los MFEs son CSR (ADR-002).
- **Decisión**: Cargar remotes vía `next/dynamic` con `ssr: false` en `page.tsx`. La Shell SSR renderiza el shell HTML (header, footer, structured data) y deja el agujero para el MFE.
- **Alternativas rechazadas**: SSR de remotes — requiere `nextjs-mf` server runtime, complica el pipeline y no aporta SEO sobre vistas dinámicas.

### D-03 — `FlightResults` como clase con `private readonly offers`
- **Contexto**: INV-05 exige que filter/sort NUNCA muten el agregado.
- **Decisión**: Encapsular `offers` privado y exponer `filter()`/`sort()` que devuelven `ReadonlyArray<FlightOffer>` derivados. Constructor privado + factory `fromOffers` que congela el array.
- **Alternativas rechazadas**: Hooks con `useMemo` sin agregado — pierde la garantía de INV-05 como contrato testeable.

### D-04 — Validación de URL en `results-mfe`, no en la Shell
- **Contexto**: R-02 requiere redirect a `/` ante params inválidos.
- **Decisión**: La Shell solo monta el remote. La decisión de redirect vive en `ResultsPage.tsx` del MFE (es el único que conoce el shape del dominio de búsqueda).
- **Alternativas rechazadas**: `middleware.ts` de Next validando params — acopla la Shell a tipos de BC-001/BC-002, viola encapsulación de bounded context.

### D-05 — Navegación cross-MFE vía `window.location.assign`
- **Contexto**: `search-mfe` (Vite, sin router de Next) debe navegar a `/results`.
- **Decisión**: Full navigation (`window.location.assign`). La Shell vuelve a montar (Next SSR del shell HTML + dynamic import del nuevo remote).
- **Alternativas rechazadas**:
  - **Compartir `next/router` vía Module Federation**: aumenta acoplamiento y singletons frágiles.
  - **History API + custom event al shell**: requiere coordinación cross-MFE que viola INV-06 (URL es el único bus).

### D-06 — TanStack Query como único repositorio
- **Contexto**: ADR-005 elimina la capa Repository formal.
- **Decisión**: `useAutocompleteSuggestions` y `useResults` exponen el `UseQueryResult` directo. `select` mapea la respuesta cruda al agregado (`FlightResults.fromOffers`).
- **Alternativas rechazadas**: Interface `LocationSuggestionsRepository` + adapter — duplica lo que `useQuery + queryFn` ya provee.

### D-07 — Mock determinístico en el BFF (no en el MFE)
- **Contexto**: Esta fase no tiene servicio real de vuelos.
- **Decisión**: El mock vive en `bff/src/adapters/internalFlights.ts`. El MFE solo conoce el endpoint real. Cambiar mock por real es un único swap del adapter.
- **Alternativas rechazadas**: MSW en el MFE — opacaría el contrato real y haría más difícil verificar la integración E2E.

### D-08 — Singleton de `QueryClient` por MFE, no compartido
- **Contexto**: Cada MFE es un bundle independiente con su árbol React.
- **Decisión**: Cada MFE monta su propio `QueryClientProvider` en su entry (`SearchWidget.tsx`, `ResultsPage.tsx`). No se comparte cache cross-MFE.
- **Alternativas rechazadas**: Exponer `queryClient` vía shared-kernel — los MFEs no tienen lifecycle compartido (la Shell remonta entre rutas).

---

## Trazabilidad: invariantes del spec → mecanismos del diseño

| Invariante | Mecanismo |
|------------|-----------|
| INV-01 (`SearchQuery` válido) | `SearchQuery.validate()` con `ValidationFailure[]`. |
| INV-02 (`Airport` inmutable) | `Airport` definido en shared-kernel como `readonly`. Mapeo en BFF (`toDomain`). |
| INV-03 (autocomplete 0..5) | `suggestAirports(term, 5)` en BFF + `enabled: term.length>=2` en hook. |
| INV-04 (`adults >= 1`) | `PassengerCount.create()` lanza si no se cumple. |
| INV-05 (`FlightResults` no mutado) | Constructor privado, `Object.freeze`, `filter/sort` devuelven copias. |
| INV-06 (URL único bus) | `parseSearchCriteria` + `window.location.assign` + ausencia de estado compartido. |
| INV-07 (shared-kernel sin imports de apps) | Lint rule + `tsconfig.references` sin path al revés (cubierto en tasks). |
| INV-08 (`returnDate` ausente en one-way) | `SearchQuery.toUrlParams()` omite el param + parser rechaza si está. |
| INV-09 | (no presente en el spec actual — N/A) |

---

## Riesgos arquitectónicos

| Riesgo | Mitigación |
|--------|-----------|
| Interop Webpack ↔ Vite Module Federation con React singleton | Forzar `singleton: true` con `requiredVersion: false` en Next.js; smoke test temprano (un componente trivial expuesto). Si falla, fallback documentado: migrar shell a Rspack. |
| `airports.json` muy grande en el bundle del BFF | Cargar como JSON puro (no incluido en bundle JS), considerar índice en memoria si lookup linear es lento. |
| Full navigation entre MFEs pierde el cache de TanStack | Aceptable en esta fase — los criterios viven en URL y el query key es estable, así que el cache de la primera carga se reusa al volver. |
| `next/dynamic` con `ssr: false` produce CLS al montar el MFE | Reservar altura mínima en el `loading` para evitar layout shift (UX a refinar en tasks). |
