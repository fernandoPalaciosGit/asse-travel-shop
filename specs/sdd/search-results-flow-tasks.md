# Tareas: search-results-flow

**Proyecto**: asse-travel-shop
**Delivery strategy**: single-pr (desafío técnico, todo en un PR)
**Generado**: 2026-05-17

---

## Resumen de tareas por grupo

| Grupo | Nombre | Tareas | Paralelo c/ |
|-------|--------|--------|-------------|
| G0 | Bootstrap monorepo | 5 | — |
| G1 | Shared Kernel | 4 | G0 requerido |
| G2 | BFF | 6 | G1 requerido |
| G3 | search-mfe | 9 | G1 requerido |
| G4 | results-mfe | 9 | G1 requerido |
| G5 | Shell | 6 | G2+G3+G4 requeridos |
| G6 | Verificación | 3 | G5 requerido |
| **Total** | | **42** | |

G2, G3 y G4 pueden desarrollarse en paralelo una vez G1 está completo.

---

## Review Workload Forecast

| Campo | Valor |
|-------|-------|
| Líneas de código estimadas | 2.000 – 2.800 |
| Archivos a crear | ~75 |
| Riesgo presupuesto 400 líneas | High |
| Chained PRs recommended | No |
| Delivery strategy | single-pr |
| Chain strategy | size-exception |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: size-exception
400-line budget risk: High

> **Nota**: este es un desafío técnico cuyo objetivo es demostrar la arquitectura completa en un único PR. Se documenta como `size:exception` — el revisor es consciente del volumen.

### Unidades de trabajo sugeridas

| Unidad | Objetivo | PR |
|--------|----------|----|
| 1 | G0 + G1 + G2 (infraestructura + shared kernel + BFF) | PR único (size:exception) |
| 2 | G3 + G4 (MFEs de búsqueda y resultados) | ídem |
| 3 | G5 + G6 (shell + verificación) | ídem |

---

## Fase 1 — Bootstrap monorepo (Grupo G0)

- [x] T-G0-01 — Crear `package.json` raíz con workspaces Turborepo + pnpm
  - **Archivo(s)**: `package.json`
  - **Spec ref**: ADR-001
  - **Dependencias**: ninguna

- [x] T-G0-02 — Crear `pnpm-workspace.yaml` declarando `apps/*`, `packages/*`, `bff`
  - **Archivo(s)**: `pnpm-workspace.yaml`
  - **Spec ref**: ADR-001
  - **Dependencias**: T-G0-01

- [x] T-G0-03 — Crear `turbo.json` con pipelines `dev`, `build`, `typecheck`, `test`
  - **Archivo(s)**: `turbo.json`
  - **Spec ref**: ADR-001
  - **Dependencias**: T-G0-01

- [x] T-G0-04 — Crear `tsconfig.base.json` raíz con `strict: true`, `paths` para `@asse/*`
  - **Archivo(s)**: `tsconfig.base.json`
  - **Spec ref**: INV-07
  - **Dependencias**: T-G0-01

- [x] T-G0-05 — Crear `.npmrc`, `.gitignore`, `.nvmrc` (node 20 LTS)
  - **Archivo(s)**: `.npmrc`, `.gitignore`, `.nvmrc`
  - **Spec ref**: ADR-001
  - **Dependencias**: T-G0-01

---

## Fase 2 — Shared Kernel (Grupo G1)

- [x] T-G1-01 — Scaffold `packages/shared-kernel`: `package.json`, `tsconfig.json`, `src/index.ts`
  - **Archivo(s)**: `packages/shared-kernel/package.json`, `packages/shared-kernel/tsconfig.json`, `packages/shared-kernel/src/index.ts`
  - **Spec ref**: K-01, K-05, INV-07
  - **Dependencias**: T-G0-04

- [x] T-G1-02 — Crear tipos compartidos: `Airport`, `Currency`, `DateRange`
  - **Archivo(s)**: `packages/shared-kernel/src/types/Airport.ts`, `packages/shared-kernel/src/types/Currency.ts`, `packages/shared-kernel/src/types/DateRange.ts`
  - **Spec ref**: K-01, K-02, INV-02, S-08
  - **Dependencias**: T-G1-01

- [x] T-G1-03 — Crear `HttpClient`: interface + `createFetchHttpClient(baseUrl)` + `HttpError`
  - **Archivo(s)**: `packages/shared-kernel/src/http/HttpClient.ts`
  - **Spec ref**: K-03
  - **Dependencias**: T-G1-01

- [x] T-G1-04 — Actualizar `src/index.ts` con re-exports de tipos, HttpClient y BffProvider
  - **Archivo(s)**: `packages/shared-kernel/src/index.ts`
  - **Spec ref**: K-01, K-03
  - **Dependencias**: T-G1-02, T-G1-03

---

## Fase 3 — BFF (Grupo G2)

> G2 puede ejecutarse en paralelo con G3 y G4 una vez G1 está completo.

- [x] T-G2-01 — Scaffold `bff/`: `package.json`, `tsconfig.json`, `src/index.ts` (Express + cors + JSON)
  - **Archivo(s)**: `bff/package.json`, `bff/tsconfig.json`, `bff/src/index.ts`
  - **Spec ref**: ADR-003
  - **Dependencias**: T-G0-02

- [x] T-G2-02 — Incluir `airports.json` (~7500 registros IATA, formato `{iataCode, displayName, cityName, airportName}`)
  - **Archivo(s)**: `bff/src/data/airports.json`
  - **Spec ref**: ADR-004, INV-03
  - **Dependencias**: T-G2-01

- [x] T-G2-03 — Crear `bff/src/adapters/iataAirports.ts`: ACL JSON → `Airport[]`, ranking de match, truncado a 5
  - **Archivo(s)**: `bff/src/adapters/iataAirports.ts`
  - **Spec ref**: S-02, S-03, INV-02, INV-03, ADR-004
  - **Dependencias**: T-G2-02

- [x] T-G2-04 — Crear `bff/src/routes/locations.ts`: `GET /api/locations/suggest?q=` con validación Zod, responde `Airport[]`
  - **Archivo(s)**: `bff/src/routes/locations.ts`, `bff/src/schemas/locationSchema.ts`
  - **Spec ref**: S-02, S-03, INV-03
  - **Dependencias**: T-G2-03

- [x] T-G2-05 — Crear `bff/src/adapters/internalFlights.ts`: mock determinístico via seed FNV, genera 0..12 `FlightOffer`
  - **Archivo(s)**: `bff/src/adapters/internalFlights.ts`
  - **Spec ref**: R-03, R-06, R-07
  - **Dependencias**: T-G2-01

- [x] T-G2-06 — Crear `bff/src/routes/flights.ts`: `POST /api/flights/search` con validación Zod, 400/502/200 vacío
  - **Archivo(s)**: `bff/src/routes/flights.ts`, `bff/src/schemas/flightSchema.ts`
  - **Spec ref**: R-03, R-06, R-07, Contrato BFF spec
  - **Dependencias**: T-G2-05

---

## Fase 4 — search-mfe (Grupo G3)

> G3 puede ejecutarse en paralelo con G2 y G4 una vez G1 está completo.

- [x] T-G3-01 — Scaffold `apps/search-mfe`: `package.json`, `tsconfig.json`, `vite.config.ts` con `@originjs/vite-plugin-federation` exponiendo `./SearchWidget`; `index.html`, `src/main.tsx`
  - **Archivo(s)**: `apps/search-mfe/package.json`, `apps/search-mfe/tsconfig.json`, `apps/search-mfe/vite.config.ts`, `apps/search-mfe/index.html`, `apps/search-mfe/src/main.tsx`
  - **Spec ref**: ADR-001, ADR-002, Manifiesto MFE spec
  - **Dependencias**: T-G1-05

- [x] T-G3-02 — Crear dominio BC-001: `TripType.ts` (union + type guard), `PassengerCount.ts` (clase, factory `create()`, INV-04)
  - **Archivo(s)**: `apps/search-mfe/src/domain/TripType.ts`, `apps/search-mfe/src/domain/PassengerCount.ts`
  - **Spec ref**: S-01, S-09, INV-04
  - **Dependencias**: T-G3-01

- [x] T-G3-03 — Crear `SearchQuery.ts` (Aggregate Root): `validate()` retorna `{ok,query}|{ok,failures}`, `toUrlParams()` omite `returnDate` en one-way
  - **Archivo(s)**: `apps/search-mfe/src/domain/SearchQuery.ts`
  - **Spec ref**: S-05, S-06, S-07, INV-01, INV-08
  - **Dependencias**: T-G3-02

- [x] T-G3-04 — Crear `autocompleteService.ts`: fetch a `GET /api/locations/suggest?q=` via `HttpClient`, retorna `Airport[]`
  - **Archivo(s)**: `apps/search-mfe/src/features/autocomplete/services/autocompleteService.ts`
  - **Spec ref**: S-02, S-11
  - **Dependencias**: T-G3-01, T-G1-03

- [x] T-G3-05 — Crear `useAutocompleteSuggestions.ts`: TanStack Query, `enabled` cuando `term.length >= 2`, `staleTime` 5 min, query key canónica
  - **Archivo(s)**: `apps/search-mfe/src/features/autocomplete/hooks/useAutocompleteSuggestions.ts`
  - **Spec ref**: S-02, INV-03
  - **Dependencias**: T-G3-04

- [x] T-G3-06 — Crear `AutocompleteInput.tsx`: input controlado, muestra lista de sugerencias (`Airport[]`), selección actualiza el campo
  - **Archivo(s)**: `apps/search-mfe/src/features/autocomplete/AutocompleteInput.tsx`
  - **Spec ref**: S-02, S-03, S-04
  - **Dependencias**: T-G3-05

- [x] T-G3-07 — Crear `useSearchForm.ts`: controla estado del formulario, llama `SearchQuery.validate()`, navega a `/results` con `window.location.assign` si válido
  - **Archivo(s)**: `apps/search-mfe/src/features/search-form/hooks/useSearchForm.ts`
  - **Spec ref**: S-01, S-04, S-05, S-06, INV-01
  - **Dependencias**: T-G3-03

- [x] T-G3-08 — Crear `SearchForm.tsx`: monta `AutocompleteInput` para origin/destination, date pickers, passenger selectors, trip type toggle, botón Search deshabilitado si inválido
  - **Archivo(s)**: `apps/search-mfe/src/features/search-form/SearchForm.tsx`
  - **Spec ref**: S-01, S-04, S-07, INV-06
  - **Dependencias**: T-G3-06, T-G3-07

- [x] T-G3-09 — Crear `SearchWidget.tsx` (entry point): envuelve `SearchForm` en `QueryClientProvider`; este es el módulo federado expuesto
  - **Archivo(s)**: `apps/search-mfe/src/SearchWidget.tsx`
  - **Spec ref**: Manifiesto MFE spec
  - **Dependencias**: T-G3-08

---

## Fase 5 — results-mfe (Grupo G4)

> G4 puede ejecutarse en paralelo con G2 y G3 una vez G1 está completo.

- [x] T-G4-01 — Scaffold `apps/results-mfe`: `package.json`, `tsconfig.json`, `vite.config.ts` con `@originjs/vite-plugin-federation` exponiendo `./ResultsPage`; `index.html`, `src/main.tsx`
  - **Archivo(s)**: `apps/results-mfe/package.json`, `apps/results-mfe/tsconfig.json`, `apps/results-mfe/vite.config.ts`, `apps/results-mfe/index.html`, `apps/results-mfe/src/main.tsx`
  - **Spec ref**: ADR-001, ADR-002, Manifiesto MFE spec
  - **Dependencias**: T-G1-05

- [x] T-G4-02 — Crear dominio BC-002 (value objects): `Airline.ts`, `Schedule.ts`, `Duration.ts`, `Price.ts` (con `comparePrice`), `Segment.ts`, `Itinerary.ts`, `FlightOffer.ts`
  - **Archivo(s)**: `apps/results-mfe/src/domain/Airline.ts`, `apps/results-mfe/src/domain/Schedule.ts`, `apps/results-mfe/src/domain/Duration.ts`, `apps/results-mfe/src/domain/Price.ts`, `apps/results-mfe/src/domain/Segment.ts`, `apps/results-mfe/src/domain/Itinerary.ts`, `apps/results-mfe/src/domain/FlightOffer.ts`
  - **Spec ref**: R-06
  - **Dependencias**: T-G4-01

- [x] T-G4-03 — Crear `FlightResults.ts` (Aggregate Root): constructor privado, `fromOffers()`, `Object.freeze`, `filter()` y `sort()` devuelven copias, tipos `FilterCriteria` y `SortOrder`
  - **Archivo(s)**: `apps/results-mfe/src/domain/FlightResults.ts`
  - **Spec ref**: R-04, R-05, INV-05
  - **Dependencias**: T-G4-02

- [x] T-G4-04 — Crear `parseSearchCriteria.ts`: parser canónico de URL params, retorna `SearchCriteria | null`; valida regex IATA, regex ISO fecha, `adults >= 1`, `returnDate` ausente en one-way
  - **Archivo(s)**: `apps/results-mfe/src/domain/parseSearchCriteria.ts`
  - **Spec ref**: R-01, R-02, INV-06, INV-08
  - **Dependencias**: T-G4-01

- [x] T-G4-05 — Crear `flightService.ts`: `POST /api/flights/search` via `HttpClient`, serializa `SearchCriteria`, retorna `FlightOffer[]`
  - **Archivo(s)**: `apps/results-mfe/src/features/results-list/services/flightService.ts`
  - **Spec ref**: R-03
  - **Dependencias**: T-G4-04, T-G1-03

- [x] T-G4-06 — Crear `useResults.ts`: TanStack Query, `select` mapea a `FlightResults.fromOffers()`, maneja estado vacío y error de red
  - **Archivo(s)**: `apps/results-mfe/src/features/results-list/hooks/useResults.ts`
  - **Spec ref**: R-03, R-07, INV-05
  - **Dependencias**: T-G4-05, T-G4-03

- [x] T-G4-07 — Crear `ResultsList.tsx`: renderiza lista de `FlightOffer` mostrando precio, horarios, duración, aerolínea; estado vacío vs estado error
  - **Archivo(s)**: `apps/results-mfe/src/features/results-list/ResultsList.tsx`
  - **Spec ref**: R-06, R-07
  - **Dependencias**: T-G4-06

- [x] T-G4-08 — Crear `useFilters.ts` + `FilterPanel.tsx`: estado de `FilterCriteria`; crear `useSort.ts` + `SortBar.tsx`: estado de `SortOrder`
  - **Archivo(s)**: `apps/results-mfe/src/features/filters/hooks/useFilters.ts`, `apps/results-mfe/src/features/filters/FilterPanel.tsx`, `apps/results-mfe/src/features/sorting/hooks/useSort.ts`, `apps/results-mfe/src/features/sorting/SortBar.tsx`
  - **Spec ref**: R-05, INV-05
  - **Dependencias**: T-G4-07

- [x] T-G4-09 — Crear `ResultsPage.tsx` (entry point): parsea URL params con `parseSearchCriteria`, `useEffect` redirige a `/` si `null` (R-02), monta `ResultsList` + `FilterPanel` + `SortBar` en `QueryClientProvider`
  - **Archivo(s)**: `apps/results-mfe/src/ResultsPage.tsx`
  - **Spec ref**: R-01, R-02, R-04, INV-06, Manifiesto MFE spec
  - **Dependencias**: T-G4-08, T-G4-04

---

## Fase 6 — Shell (Grupo G5)

> G5 requiere que G2, G3 y G4 estén completos.

- [x] T-G5-01 — Scaffold `apps/shell`: `package.json`, `tsconfig.json`, `next.config.js` con `@module-federation/nextjs-mf`, remotes `searchMfe` y `resultsMfe` via env vars
  - **Archivo(s)**: `apps/shell/package.json`, `apps/shell/tsconfig.json`, `apps/shell/next.config.js`
  - **Spec ref**: ADR-001, ADR-002, Manifiesto MFE spec
  - **Dependencias**: T-G3-09, T-G4-09

- [x] T-G5-02 — Crear `.env.local.example` con `NEXT_PUBLIC_SEARCH_MFE_URL`, `NEXT_PUBLIC_RESULTS_MFE_URL`, `NEXT_PUBLIC_BFF_URL`, `VITE_BFF_URL`
  - **Archivo(s)**: `apps/shell/.env.local.example`, `apps/search-mfe/.env.example`, `apps/results-mfe/.env.example`
  - **Spec ref**: Manifiesto MFE spec (URLs configurables por env)
  - **Dependencias**: T-G5-01

- [x] T-G5-03 — Crear `components/RemoteErrorBoundary.tsx`: class component, captura errores de carga de remote
  - **Archivo(s)**: `apps/shell/components/RemoteErrorBoundary.tsx`
  - **Spec ref**: ADR-002 (next/dynamic ssr:false + ErrorBoundary)
  - **Dependencias**: T-G5-01

- [x] T-G5-04 — Crear `app/page.tsx`: monta `SearchWidget` via `next/dynamic` `ssr:false`, envuelto en `Suspense` + `RemoteErrorBoundary`
  - **Archivo(s)**: `apps/shell/app/page.tsx`
  - **Spec ref**: ADR-002, S-07
  - **Dependencias**: T-G5-03

- [x] T-G5-05 — Crear `app/results/page.tsx`: monta `ResultsPage` via `next/dynamic` `ssr:false`, envuelto en `Suspense` + `RemoteErrorBoundary`
  - **Archivo(s)**: `apps/shell/app/results/page.tsx`
  - **Spec ref**: ADR-002, R-01
  - **Dependencias**: T-G5-03

- [x] T-G5-06 — Crear `app/layout.tsx` raíz de Next.js con `<html>`, `<body>`, metadata base
  - **Archivo(s)**: `apps/shell/app/layout.tsx`
  - **Spec ref**: ADR-002
  - **Dependencias**: T-G5-04

---

## Fase 7 — Verificación (Grupo G6)

> G6 requiere que G5 esté completo.

- [ ] T-G6-01 — Verificar arranque completo: `pnpm dev` desde raíz levanta shell (:3000), search-mfe (:3001), results-mfe (:3002), bff (:3003) sin errores de consola
  - **Archivo(s)**: ninguno (verificación manual)
  - **Spec ref**: ADR-001, Sección smoke test arquitectura.md
  - **Dependencias**: T-G5-06

- [ ] T-G6-02 — Smoke test funcional: autocomplete ≥2 chars → ≤5 sugerencias; formulario vacío → botón deshabilitado; submit válido → URL correcta; results-mfe carga vuelos; filtros/sort actualizan lista sin refetch; URL inválida → redirect `/`
  - **Archivo(s)**: ninguno (verificación manual)
  - **Spec ref**: S-01..S-11, R-01..R-11, INV-01..INV-08
  - **Dependencias**: T-G6-01

- [ ] T-G6-03 — `pnpm typecheck` pasa con cero errores en todos los workspaces (TypeScript strict)
  - **Archivo(s)**: ninguno (verificación de compilación)
  - **Spec ref**: INV-07, `tsconfig.base.json` strict
  - **Dependencias**: T-G6-01

---

## Grafo de dependencias resumido

```
G0 (bootstrap)
  └── G1 (shared-kernel)
        ├── G2 (bff)          ─┐
        ├── G3 (search-mfe)    ├── G5 (shell) ── G6 (verificación)
        └── G4 (results-mfe)  ─┘
```

G2, G3, G4 son **paralelos entre sí** (todos dependen solo de G1).
G5 es **secuencial**: espera a G2, G3 y G4.
G6 es **secuencial**: espera a G5.
