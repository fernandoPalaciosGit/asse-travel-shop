# SDD Spec — search-results-flow

## Decisiones arquitectónicas

| ADR | Decisión                                                                         |
|-----|----------------------------------------------------------------------------------|
| ADR-001 | MFE con Module Federation; Turborepo monorepo dev, deploy independiente por MFE  |
| ADR-002 | Shell SSR vía Next.js + App Router (TankStack); MFEs CSR vía React 18 + Vite     |
| ADR-003 | BFF (Node.js) agrega microservicios internos                   |
| ADR-004 | Amadeus Airport & City Search envuelto en Anti-Corruption Layer (AmadeusAdapter) |
| ADR-005 | FSD-lite: `domain/` (clases TS puras) + `features/<name>/services|hooks|componentes` por MFE. Sin ports, adapters ni use cases formales. |

---

## Contratos de integración

### Esquema de URL (handoff Search → Results)

```
/results?origin={IATA}&destination={IATA}&departDate={YYYY-MM-DD}&returnDate={YYYY-MM-DD}&adults={n}&children={n}&infants={n}&tripType={one-way|round-trip}
```

- `returnDate` DEBE omitirse cuando `tripType=one-way`.
- Todos los parámetros DEBEN estar presentes para una carga válida de la página Results.
- Parámetros inválidos o ausentes DEBEN redirigir a `/` (homepage).

### Contrato del endpoint BFF

| Endpoint | Método | Caller | Respuesta |
|----------|--------|--------|-----------|
| `/api/locations/suggest?q={term}` | GET | search-mfe | `Airport[]` (0–5 resultados) |
| `/api/flights/search` | POST | results-mfe | `FlightOffer[]` |

El body del request de `POST /api/flights/search` refleja los parámetros de URL. Shape de respuesta de `FlightOffer[]`:
```
FlightOffer { id, price: Price, itineraries: Itinerary[], airline: Airline }
Price       { amount: number, currency: Currency }
Itinerary   { segments: Segment[], duration: Duration }
Segment     { origin: Airport, destination: Airport, schedule: Schedule }
Schedule    { departAt: ISO8601, arriveAt: ISO8601 }
```

### Manifiesto de remotes de Module Federation

Cada remote de MFE DEBE exponer un `remoteEntry.js` en una URL estable. La shell DEBE declarar los remotes:

```
search-mfe  → expone: ./SearchWidget   (montado en /)
results-mfe → expone: ./ResultsPage    (montado en /results)
```

El manifiesto de remotes DEBE ser configurable por entorno (no URLs hardcodeadas).

---

## BC-001: Dominio de Búsqueda — Especificación completa

### Propósito

Captura, valida y envía la intención de búsqueda de vuelo del usuario. Produce una URL que impulsa la página de Resultados.

### Estructura interna (FSD-lite)

| Concepto | Artefactos |
|----------|------------|
| Aggregate Root | `SearchQuery` |
| Value Objects | `Airport`, `TripType`, `PassengerCount`, `DateRange` |
| Features | `search-form` (formulario + validación), `autocomplete` (sugerencias) |
| Services (por feature) | `locationService.ts` → BFF `GET /api/locations/suggest?q=`; `autocompleteService.ts` → mismo endpoint |
| Hooks (por feature) | `useSearchForm` (orquestación + TanStack Query), `useAutocompleteSuggestions` (debounce + query) |

**Nota**: La ACL que traduce la fuente externa al tipo `Airport` vive en el BFF, no en el MFE. El MFE solo consume `Airport[]` listos.

### Requerimientos

| ID | Requerimiento | Fuerza |
|----|---------------|--------|
| S-01 | El formulario de búsqueda DEBE recolectar: origen, destino, fecha de ida, fecha de vuelta (solo ida y vuelta), adultos, niños, bebés, tipo de viaje | MUST |
| S-02 | El sistema DEBE mostrar hasta 5 sugerencias de autocompletado cuando el usuario escribe en origen o destino | MUST |
| S-03 | Las sugerencias de autocompletado DEBEN contener código IATA + nombre; la traducción de la fuente externa al tipo `Airport` ocurre en el BFF (ACL), nunca en el MFE | MUST |
| S-04 | El botón Buscar DEBE estar deshabilitado hasta que todos los campos requeridos sean válidos | MUST |
| S-05 | `SearchQuery` DEBE ser rechazado si algún campo requerido está vacío | MUST |
| S-06 | `SearchQuery` DEBE ser rechazado si `departDate >= returnDate` para ida y vuelta | MUST |
| S-07 | En envío válido, el sistema DEBE navegar a `/results` con el esquema de URL definido en los Contratos de integración | MUST |
| S-08 | El Value Object `Airport` DEBE ser inmutable: solo código IATA + nombre de display | MUST |
| S-09 | `PassengerCount` DEBE hacer cumplir: adults >= 1; children >= 0; infants >= 0 | MUST |
| S-10 | El feature `autocomplete` de search-mfe DEBE obtener sugerencias llamando al BFF `GET /api/locations/suggest?q=`; el hook `useAutocompleteSuggestions` y el service `autocompleteService` son los únicos puntos de llamada | MUST |

#### Escenario: S-01-A — El usuario completa todos los campos y envía (happy path)

- GIVEN el formulario de búsqueda se muestra con todos los campos vacíos
- WHEN el usuario completa origen, destino, fecha de ida, fecha de vuelta, selecciona ida y vuelta y 2 adultos
- AND hace clic en Buscar
- THEN el navegador va a `/results?origin={IATA}&destination={IATA}&departDate=...&returnDate=...&adults=2&children=0&infants=0&tripType=round-trip`

#### Escenario: S-02-A — Autocompletado muestra hasta 5 sugerencias

- GIVEN el usuario ha escrito 3 caracteres en el campo de destino
- WHEN el sistema consulta `LocationSuggestionsRepository`
- THEN se muestran entre 0 y 5 sugerencias de tipo `Airport`
- AND cada sugerencia muestra código IATA y nombre de display

#### Escenario: S-02-B — Autocompletado retorna cero resultados

- GIVEN el usuario ha escrito una cadena que no coincide con ningún aeropuerto
- WHEN el sistema consulta `LocationSuggestionsRepository`
- THEN se muestra una lista de sugerencias vacía (sin estado de error)

#### Escenario: S-03-A — La ACL en el BFF elimina campos de la fuente externa

- GIVEN la fuente de aeropuertos (dataset IATA / Amadeus) retorna un payload con campos propietarios
- WHEN el BFF lo procesa en `bff/src/adapters/iataAirports.ts`
- THEN el BFF retorna al MFE exclusivamente `Airport[]` con `iataCode` y `displayName`
- AND ningún campo específico de la fuente externa llega al MFE

#### Escenario: S-04-A — El envío es bloqueado cuando el formulario es inválido

- GIVEN el campo de destino está vacío
- WHEN el usuario intenta hacer clic en Buscar
- THEN el botón Buscar permanece deshabilitado

#### Escenario: S-06-A — Rango de fechas inválido para ida y vuelta

- GIVEN `tripType=round-trip`, `departDate=2026-06-20`, `returnDate=2026-06-15`
- WHEN el formulario es validado
- THEN la navegación a `/results` NO ocurre

#### Escenario: S-07-A — Viaje de solo ida omite returnDate

- GIVEN `tripType=one-way` y todos los demás campos válidos
- WHEN el usuario envía
- THEN la URL a la que se navega NO contiene `returnDate`

---

## BC-002: Dominio de Resultados — Especificación completa

### Propósito

Carga, muestra, filtra y ordena las ofertas de vuelo recuperadas del BFF. El dominio es impulsado enteramente por parámetros de URL.

### Estructura interna (FSD-lite)

| Concepto | Artefactos |
|----------|------------|
| Aggregate Root | `FlightResults` |
| Value Objects | `FlightOffer`, `Price`, `Duration`, `Schedule`, `Airline` |
| Features | `results-list`, `filters`, `sorting` |
| Services (por feature) | `flightService.ts` → BFF `POST /api/flights/search` |
| Hooks (por feature) | `useResults`, `useFilters`, `useSort` (TanStack Query + estado local) |

### Requerimientos

| ID | Requerimiento | Fuerza |
|----|---------------|--------|
| R-01 | El sistema DEBE parsear los criterios de búsqueda desde los parámetros de URL al cargar la página | MUST |
| R-02 | Si algún parámetro de URL requerido está ausente o es inválido, el sistema DEBE redirigir a `/` | MUST |
| R-03 | El sistema DEBE llamar a `BFF POST /api/flights/search` desde `flightService.ts` y poblar el agregado `FlightResults` | MUST |
| R-04 | `FlightResults` DEBE ser la única fuente de verdad para la lista mostrada | MUST |
| R-05 | Las operaciones de filtro y orden DEBEN producir una vista derivada; NO DEBEN mutar el agregado `FlightResults` original | MUST |
| R-06 | Cada `FlightOffer` mostrado DEBE incluir: precio, hora de salida, hora de llegada, duración del vuelo, aerolínea | MUST |
| R-07 | El sistema DEBE manejar una respuesta de cero resultados mostrando un estado vacío apropiado | MUST |
| R-08 | Los criterios de búsqueda NO DEBEN almacenarse en memoria compartida o singletons a nivel de módulo; los parámetros de URL son el único bus de integración | MUST |

#### Escenario: R-01-A — URL válida carga resultados (happy path)

- GIVEN el usuario navega a `/results?origin=MAD&destination=BCN&departDate=2026-06-15&returnDate=2026-06-20&adults=2&children=0&infants=0&tripType=round-trip`
- WHEN la página de Resultados se monta
- THEN `flightService.ts` llama a `BFF POST /api/flights/search` con los parámetros parseados
- AND se muestra la lista de entradas `FlightOffer`

#### Escenario: R-02-A — Parámetro de URL faltante dispara redirección

- GIVEN el usuario navega a `/results` con el parámetro `destination` ausente
- WHEN la página de Resultados se monta
- THEN el sistema redirige a `/`
- AND no se hace ninguna llamada al BFF

#### Escenario: R-05-A — El filtro no muta el agregado

- GIVEN `FlightResults` contiene 10 ofertas
- WHEN el usuario aplica un filtro de precio
- THEN la lista mostrada refleja la vista filtrada
- AND `FlightResults` internamente sigue teniendo las 10 ofertas originales

#### Escenario: R-05-B — El orden no muta el agregado

- GIVEN `FlightResults` contiene 10 ofertas
- WHEN el usuario cambia el orden a "más barato primero"
- THEN el orden mostrado cambia
- AND el orden interno de `FlightResults` no cambia

#### Escenario: R-07-A — Estado de cero resultados

- GIVEN el BFF retorna un array de ofertas vacío
- WHEN `FlightResults` es poblado
- THEN la UI renderiza un estado vacío (sin lista, sin error)

#### Escenario: R-03-A — Falla de llamada al BFF (error de red)

- GIVEN el BFF es inalcanzable
- WHEN `BFFFlightSearchAdapter` intenta la llamada
- THEN `ResultsEmpty` NO es emitido
- AND la UI renderiza un estado de error distinguible de los resultados vacíos

---

## BC-003: Shared Kernel — Especificación completa

### Propósito

Provee tipos compartidos y utilidades usables por ambos bounded contexts. NO es un bounded context en sí mismo.

### Requerimientos

| ID | Requerimiento | Fuerza |
|----|---------------|--------|
| K-01 | Los tipos `Airport`, `Currency`, `DateRange` DEBEN estar definidos aquí y solo aquí | MUST |
| K-02 | Los tipos que existen en un solo BC NO DEBEN ser promovidos al shared kernel | MUST |
| K-03 | El wrapper del cliente HTTP DEBE abstraer fetch/axios; los consumidores NO DEBEN importar primitivas HTTP directamente | MUST |
| K-04 | El shared kernel NO DEBE importar desde ningún paquete de app MFE | MUST NOT |

#### Escenario: K-01-A — Única fuente para tipos compartidos

- GIVEN tanto search-mfe como results-mfe necesitan el tipo `Airport`
- WHEN lo importan
- THEN ambos importan desde `@asse/shared-kernel`, no entre sí

#### Escenario: K-02-A — Tipo específico de BC permanece en su BC

- GIVEN `FlightOffer` solo es usado en results-mfe
- WHEN un desarrollador propone moverlo al shared-kernel
- THEN la spec rechaza el movimiento (invariante K-02 violada)

---

## Invariantes (afirmaciones testeables)

| ID | Invariante | Alcance |
|----|------------|---------|
| INV-01 | La validez de `SearchQuery` requiere todos los campos no vacíos AND (one-way OR departDate < returnDate) | BC-001 |
| INV-02 | El VO `Airport` es inmutable; campos: `iataCode: string`, `displayName: string` únicamente | BC-001, K |
| INV-03 | Cantidad de resultados de autocompletado: 0 ≤ n ≤ 5 | BC-001 |
| INV-04 | `PassengerCount` adults ≥ 1 | BC-001 |
| INV-05 | El agregado `FlightResults` nunca es mutado por filtro u orden | BC-002 |
| INV-06 | Los parámetros de URL son el único canal de estado cross-MFE | BC-001, BC-002 |
| INV-07 | El shared kernel tiene cero importaciones desde paquetes de app (K-04) | BC-003 |
| INV-08 | El parámetro `returnDate` NO DEBE aparecer en la URL cuando `tripType=one-way` | BC-001 |
| INV-09 | Los MFEs NUNCA llaman directamente a fuentes externas (Amadeus, datasets IATA); todas las llamadas externas pasan por el BFF | BC-001, BC-002 |

---

## Fuera de alcance (esta fase)

Lo siguiente está explícitamente excluido y NO DEBE implementarse en este cambio:

- Flujo de reserva (selección de asientos, detalles de pasajeros, pago)
- Autenticación y cuentas de usuario
- Procesamiento de pagos
- Gestión y confirmación de órdenes
- Alertas de precios o seguimiento de tarifas
- Integración de fidelidad/recompensas
- Búsqueda multi-ciudad
- Búsqueda de hoteles o alquiler de autos
- Endurecimiento de accesibilidad (WCAG) — solo a11y básico
- Internacionalización / localización (i18n)
- Instrumentación analítica más allá de domain events
- Configuración de pipeline CI/CD
- Infraestructura de producción (DNS, CDN, gestión de secrets)
- Implementación de tests Playwright end-to-end (la spec solo define escenarios; el código de test es una tarea separada)
