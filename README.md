# asse-travel-shop

Aplicación de búsqueda de vuelos construida como **prueba técnica Senior**. Implementa un flujo completo Homepage (formulario de búsqueda) → Resultados (listado de vuelos) bajo arquitectura **DDD + Micro-Frontend + Spec-Driven Development**.

---

## Arquitectura de despliegue

```mermaid
graph TB
    subgraph Browser["Navegador"]
        U(["Usuario"])
    end

    subgraph Shell["apps/shell — Next.js 14"]
        HP["/ — Homepage"]
        RP["/results — Resultados"]
    end

    subgraph SMFE["apps/search-mfe — React 18 + Vite"]
        SW["SearchWidget (remote)"]
    end

    subgraph RMFE["apps/results-mfe — React 18 + Vite"]
        RW["ResultsPage (remote)"]
    end

    subgraph BFF["bff — Node.js + Express"]
        L["GET /api/locations/suggest"]
        F["POST /api/flights/search"]
    end

    U --> Shell
    HP -- "Module Federation" --> SMFE
    RP -- "Module Federation" --> RMFE
    SMFE -- REST --> BFF
    RMFE -- REST --> BFF
```

> La Shell actúa como **host** de Module Federation. Cada MFE es un **remote** independiente desplegable por separado. El BFF es la **única capa** que accede a fuentes externas — los MFEs nunca llaman a APIs de terceros directamente.

---

## Decisiones arquitectónicas

| ADR | Decisión |
|-----|----------|
| **ADR-001** | Monorepo Turborepo + pnpm workspaces. Deploy independiente por MFE via Webpack/Vite Module Federation. |
| **ADR-002** | Shell SSR con Next.js 14 App Router (SEO, structured data). MFEs CSR con React 18 + Vite (resultados dinámicos). |
| **ADR-003** | Backend for Frontend (Node.js + Express) agrega microservicios y expone una API REST adaptada al cliente. |
| **ADR-004** | El BFF es el único punto de integración con fuentes externas. La Anti-Corruption Layer vive en `bff/src/adapters/`. Los MFEs solo consumen endpoints del BFF. |
| **ADR-005** | FSD-lite como arquitectura interna de cada MFE: `domain/` (clases TS puras) + `features/<nombre>/{services, hooks, components}`. Sin ports, adapters formales ni use-case classes. Los hooks son los use cases; TanStack Query es el repositorio. |

---

## Modelo de dominio (DDD)

```mermaid
graph LR
    subgraph SK["packages/shared-kernel"]
        A["Airport\n{ iataCode, displayName }"]
        C["Currency\n'EUR' | 'USD' | 'GBP'"]
        D["DateRange\n{ from, to }"]
        H["HttpClient"]
        E["EventBus\n(Custom Events API)"]
    end

    subgraph BC1["BC-001 · Search Domain\napps/search-mfe"]
        SQ["SearchQuery\n(Aggregate Root)"]
        PC["PassengerCount\n(Value Object)"]
        TT["TripType\n'one-way' | 'round-trip'"]
        EV1["SearchRequested\nSearchValidated\nSearchFailed"]
    end

    subgraph BC2["BC-002 · Results Domain\napps/results-mfe"]
        FR["FlightResults\n(Aggregate Root)"]
        FO["FlightOffer\n(Value Object)"]
        PR["Price\n(Value Object)"]
        EV2["ResultsLoaded · ResultsEmpty\nFilterApplied · SortChanged"]
    end

    SK --> BC1
    SK --> BC2
    BC1 -- "URL query params\n(único bus cross-MFE)" --> BC2
```

**Invariantes clave**

| Invariante | Regla |
|------------|-------|
| `SearchQuery` | Válido solo cuando todos los campos son no-vacíos y `departDate < returnDate` en ida y vuelta |
| `Airport` | Inmutable — solo `iataCode` y `displayName`. La ACL vive en el BFF. |
| `FlightResults` | Constructor privado. `filter()` y `sort()` devuelven vistas derivadas, **nunca** mutan el agregado. |
| URL params | Son el **único** canal de estado entre MFEs — sin singletons ni estado compartido. |

---

## Estructura interna de un MFE (FSD-lite)

```mermaid
graph TD
    subgraph MFE["apps/search-mfe  (idem results-mfe)"]
        D["domain/\nClases TS puras\nAggregate Roots · Value Objects\nDomain Events"]
        F["features/"]
        F1["features/autocomplete/\n├─ services/autocompleteService.ts\n├─ hooks/useAutocompleteSuggestions.ts\n└─ AutocompleteInput.tsx"]
        F2["features/search-form/\n├─ services/locationService.ts\n├─ hooks/useSearchForm.ts\n└─ SearchForm.tsx"]
        E["SearchWidget.tsx\n(entry point — expuesto via Module Federation)"]
    end

    D --> F
    F --> F1
    F --> F2
    F1 & F2 --> E
```

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Gestor de monorepo | Turborepo + pnpm workspaces |
| Shell | Next.js 14 App Router |
| MFEs | React 18 + Vite + TanStack Router |
| Module Federation | `@originjs/vite-plugin-federation` (MFEs) · `@module-federation/nextjs-mf` (Shell) |
| Estado servidor | TanStack Query (React Query) |
| BFF | Node.js + Express + Zod |
| Lenguaje | TypeScript 5.x (strict mode) |

---

## Inicio rápido

Ver [CONTRIBUTING.md](.github/CONTRIBUTING.md) para requisitos, instalación y comandos de desarrollo.
