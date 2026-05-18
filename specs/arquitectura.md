# Arquitectura: asse-travel-shop
# Travel Shop: Búsqueda de Vuelos — DDD + MFE + SDD

---

## Contexto

**Objetivo**: Arquitectura frontend de nivel productivo que soporte distribución de equipos por área de negocio, aplique bounded contexts de Domain-Driven Design, y se construya de principio a fin mediante Spec-Driven Development.

---

## Decisiones de Arquitectura (ADRs)

### ADR-001 — Modelo de Deployment: Micro-Frontends (Webpack Module Federation)

**Decisión**: Arquitectura MFE con Webpack Module Federation (Turborepo). Shell como host, MFEs como remotes.

---

### ADR-002 — Estrategia de Rendering: Shell SSR (Next.js 14 + Pages Router) + MFEs CSR (React 18 + TanStack Router)

**Decisión**: La shell usa Next.js Pages Router para SSR. Los MFEs son bundles React 18 CSR con TanStack Router para el enrutamiento interno.

**Justificación**:
- Las páginas de rutas de vuelo necesitan server rendering para SEO (structured data, og:tags, indexado de Google Flights).
- Los resultados son dinámicos e iniciados por el usuario — CSR es apropiado.
- TanStack Router en los MFEs provee type-safety en rutas y parámetros.

**Restricción técnica**: `@module-federation/nextjs-mf` (la librería oficial de Module Federation para Next.js) **no soporta App Router**. La librería requiere explícitamente Pages Router. App Router requeriría cambiar la librería de integración MFE, lo que supone un cambio arquitectónico mayor. Pages Router soporta SSR completo via `getServerSideProps` y cumple todos los requisitos de SEO del proyecto.

---

### ADR-003 — Integración API: BFF + REST

**Decisión**: Un Backend for Frontend (Node.js) agrega los microservicios internos y expone una API REST con la forma que el cliente necesita.

**Justificación**: Desacopla los MFEs de los contratos de servicio interno. Permite dar forma a las respuestas (campos, estructura) sin cambiar los servicios backend. Habilita la agregación de requests (una llamada al BFF → múltiples llamadas a servicios internos).

---

### ADR-004 — Fuente de Autocompletado: BFF → dataset IATA estático (demo) / Amadeus (producción)

**Decisión**: El autocompletado se resuelve **en el BFF**, nunca en el CSR. El BFF expone `GET /api/locations/suggest?q=` y lo implementa con un JSON estático de aeropuertos IATA (para este desafío) o Amadeus (para producción).

**Justificación**: Llamar a Amadeus directamente desde el browser es un error arquitectónico — expone la API key en el cliente, tiene problemas de CORS, y no permite rate limiting. El MFE solo conoce el endpoint del BFF. La Anti-Corruption Layer (ACL) que mapea la respuesta al tipo `Airport` del dominio vive **en el BFF**.

**Para este desafío**: JSON estático (5 aeropuertos, dataset público IATA) servido por el BFF — sin API keys, sin latencia externa, demuestra la arquitectura correctamente.

---

### ADR-005 — Arquitectura Interna MFE: Domain compartido + Feature-Slice Design (FSD-lite)

**Decisión**: Cada MFE tiene un `domain/` con clases TypeScript puras compartidas entre features, y un `features/` donde cada feature tiene sus propias capas `services/`, `hooks/` y componentes. Se eliminan ports, adapters formales y use cases como capa independiente.

**Justificación**:
- Los hooks React son los use cases nativos del CSR — `useSearch()` cumple exactamente el mismo rol que `SearchFlightsUseCase`
- TanStack Query reemplaza al Repository — caché, invalidación y estado del servidor ya integrados
- Ports/adapters agregan ceremonia sin beneficio real cuando el equipo no los usa como convención
- FSD co-localiza código por feature, reduciendo la fricción de navegación

**Descartado**: 4 capas estrictas (domain/application/infrastructure/presentation) por complejidad de ports y adapters en CSR.

---

## Bounded Contexts DDD

### BC-001: Dominio de Búsqueda → `apps/search-mfe`

| Concepto DDD | Elementos |
|-------------|-----------|
| Aggregate Root | `SearchQuery` |
| Value Objects | `Airport`, `TripType` (one-way / round-trip), `PassengerCount`, `DateRange` |
| Features | `search-form` (formulario + validación), `autocomplete` (sugerencias de origen/destino) |
| Services (por feature) | `locationService.ts` → llama `BFF GET /api/locations/suggest` |
| Hooks (por feature) | `useSearchForm`, `useAutocompleteSuggestions` (orquestación + TanStack Query) |

**Nota**: La ACL que traduce la respuesta del BFF al tipo `Airport` vive en el BFF, no en el MFE.

**Invariantes**:
- `SearchQuery` es válido solo cuando todos los campos son no-vacíos Y las fechas son lógicas (salida ≤ retorno)
- El autocompletado retorna exactamente 0–5 sugerencias
- El VO `Airport` contiene solo código IATA + nombre de display

---

### BC-002: Dominio de Resultados → `apps/results-mfe`

| Concepto DDD | Elementos |
|-------------|-----------|
| Aggregate Root | `FlightResults` |
| Value Objects | `FlightOffer`, `Price`, `Duration`, `Schedule`, `Airline` |
| Features | `results-list` (listado de vuelos), `filters` (filtros), `sorting` (orden) |
| Services (por feature) | `flightService.ts` → llama `BFF POST /api/flights/search` |
| Hooks (por feature) | `useResults`, `useFilters`, `useSort` (orquestación + TanStack Query) |

**Invariantes**:
- `FlightResults` es la única fuente de verdad para la lista mostrada
- Filtros y orden producen una vista derivada — nunca mutan el agregado original
- Los criterios de búsqueda llegan vía URL query params (sin estado compartido entre MFEs)

---

### BC-003: Shared Kernel → `packages/shared-kernel`

No es un bounded context sino una librería compartida. Contiene solo tipos y utilidades que son:
- Genuinamente compartidos entre múltiples BCs
- Estables (cambian raramente)

Contenido: tipos `Airport`, `Currency`, `DateRange` + wrapper de cliente HTTP + `BffProvider` (React Context + QueryClient).

**Regla**: si un tipo existe en un solo BC, vive en ese BC — no aquí.

---

## Estructura del Proyecto

```
asse-travel-shop/
├── apps/
│   ├── shell/                            # Next.js 14 App Router (MFE host, SSR)
│   │   ├── app/
│   │   │   ├── page.tsx                  # Homepage — carga search-mfe
│   │   │   └── results/page.tsx          # Resultados — carga results-mfe
│   │   └── next.config.js                # Module Federation host config
│   │
│   ├── search-mfe/                       # React 18 CSR + TanStack Router (MFE remote)
│   │   └── src/
│   │       ├── domain/                   # clases TS puras compartidas entre features
│   │       │   ├── SearchQuery.ts        # Aggregate Root
│   │       │   ├── Airport.ts            # Value Object
│   │       │   ├── TripType.ts           # Value Object
│   │       │   └── PassengerCount.ts     # Value Object
│   │       └── features/
│   │           ├── search-form/
│   │           │   ├── services/
│   │           │   │   └── locationService.ts    # → BFF GET /api/locations/suggest
│   │           │   ├── hooks/
│   │           │   │   └── useSearchForm.ts
│   │           │   └── SearchForm.tsx
│   │           └── autocomplete/
│   │               ├── services/
│   │               │   └── autocompleteService.ts # → BFF GET /api/locations/suggest
│   │               ├── hooks/
│   │               │   └── useAutocompleteSuggestions.ts
│   │               └── AutocompleteInput.tsx
│   │
│   └── results-mfe/                      # React 18 CSR + TanStack Router (MFE remote)
│       └── src/
│           ├── domain/
│           │   ├── FlightResults.ts      # Aggregate Root
│           │   ├── FlightOffer.ts        # Value Object
│           │   └── Price.ts              # Value Object
│           └── features/
│               ├── results-list/
│               │   ├── services/
│               │   │   └── flightService.ts      # → BFF POST /api/flights/search
│               │   ├── hooks/
│               │   │   └── useResults.ts
│               │   └── ResultsList.tsx
│               ├── filters/
│               │   ├── hooks/useFilters.ts
│               │   └── FilterPanel.tsx
│               └── sorting/
│                   ├── hooks/useSort.ts
│                   └── SortBar.tsx
│
├── bff/                                  # Backend for Frontend (Node.js + Express)
│   └── src/
│       ├── routes/
│       │   ├── locations.ts              # GET /api/locations/suggest?q=
│       │   └── flights.ts                # POST /api/flights/search
│       ├── adapters/
│       │   ├── iataAirports.ts           # ACL: JSON estático → Airport[]
│       │   └── internalFlights.ts        # ACL: servicios internos → FlightOffer[]
│       └── data/
│           └── airports.json             # Dataset IATA (~7500 aeropuertos)
│
├── packages/
│   ├── shared-kernel/                    # Airport, Currency, DateRange, HTTP client
│   └── ui-components/                    # Sistema de diseño (scope: opcional)
│
├── specs/
│   ├── arquitectura.md                   # Este documento
│   ├── glosario-tecnico.md
│   ├── business.md
│   ├── sdd/
│   │   ├── search-results-flow-spec.md
│   │   ├── search-results-flow-design.md (próxima fase)
│   │   └── search-results-flow-tasks.md  (próxima fase)
│   └── adr/                              (ADRs individuales — próxima fase)
│
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## Contratos de Integración MFE

### URL como bus de integración (primario)

Navegación Search → Results vía query params:
```
/results?origin=MAD&destination=BCN&departDate=2026-06-15&returnDate=2026-06-20&adults=2&children=0&infants=0&tripType=round-trip
```

El MFE de Results lee estos parámetros al montar. Sin estado compartido entre MFEs.

### Manifiesto Module Federation

```js
// shell/next.config.js (simplificado)
remotes: {
  searchMfe: 'searchMfe@http://localhost:3001/remoteEntry.js',
  resultsMfe: 'resultsMfe@http://localhost:3002/remoteEntry.js',
}
```

### Dependencias compartidas como singletons

React + React-DOM compartidos como singletons vía la config `shared` de Module Federation para evitar conflictos de versión.

---

## Stack Tecnológico

| Capa | Decisión |
|------|----------|
| Gestor de monorepo | Turborepo + pnpm workspaces |
| Shell | Next.js 14 Pages Router (SSR) |
| MFEs | React 18 + Vite + TanStack Router (CSR) |
| Protocolo MFE | Webpack Module Federation v2 / `@originjs/vite-plugin-federation` |
| Lenguaje | TypeScript 5.x (modo estricto) |
| API autocompletado | Amadeus `Airport & City Search` |
| BFF | Node.js + Express (servicio separado, mockeado en esta fase) |
| Testing | Vitest (unitario) + Playwright (e2e) |
| Estado servidor | TanStack Query (React Query) |
| Estado local de dominio | React Context |

---

## Fases SDD de Implementación

| Fase | Descripción | Artefacto |
|------|-------------|-----------|
| Fase 0 | SDD Init — detección de stack y cache de contexto | `engram: sdd-init/asse-travel-shop` |
| Fase 1 | SDD Spec — specs formales por bounded context | `specs/sdd/search-results-flow-spec.md` ✓ |
| Fase 1b | SDD Spec — Glosario técnico | `specs/glosario-tecnico.md` ✓ |
| Fase 2 | SDD Design — diseño técnico (MFE config, BFF contracts, modelo de dominio) | `specs/sdd/search-results-flow-design.md` |
| Fase 3 | SDD Tasks — breakdown de tareas de implementación | `specs/sdd/search-results-flow-tasks.md` |
| Fase 4 | SDD Apply — scaffold monorepo + MFE plumbing + dominios DDD | código |
| Fase 5 | SDD Verify — validación contra specs y diseño | `specs/sdd/search-results-flow-verify.md` |

---

## Verificación (smoke test completo)

Al finalizar las fases de implementación:

1. `pnpm dev` desde el root → las 3 apps arrancan (shell :3000, search-mfe :3001, results-mfe :3002)
2. `localhost:3000` renderiza la shell con search-mfe cargado vía Module Federation
3. El autocompletado se dispara al escribir ≥2 chars → muestra ≤5 sugerencias desde el AmadeusAdapter
4. Envío con campo vacío → la validación bloquea la búsqueda
5. Búsqueda válida → navega a `/results?origin=...` con los query params correctos
6. La página de resultados carga results-mfe vía Module Federation, lee los query params, renderiza el listado de vuelos
7. Los controles de filtro/orden actualizan la lista sin re-fetchear
8. Modo estricto TypeScript: `pnpm typecheck` pasa con cero errores
