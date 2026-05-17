# Glosario Técnico

### 1. Domain-Driven Design (DDD)

**Categoría**: Paradigma de diseño de software

**Definición**: Enfoque metodológico, sistematizado (use case + puerto + adapter), en el que el modelo del dominio de negocio es el núcleo organizador de todo el sistema. DDD opera en dos niveles:

- *strategic design* — cómo dividir el sistema en partes con responsabilidades claras (Bounded Context, Ubiquitous Language, Context Mapping)

-  *tactical design* — cómo modelar el interior de cada parte (Aggregate Root, Value Object, Repository, Domain Event). 

Principio central: el código debe hablar el mismo lenguaje que el negocio.


**En este proyecto**: Toda la estructura de `asse-travel-shop` está basada en DDD. Los MFEs son Bounded Contexts (`search-mfe`, `results-mfe`). Los artefactos de dominio son: `SearchQuery` y `FlightResults` (Aggregate Roots), `Airport` y `Price` (Value Objects), `SearchRequested` y `ResultsLoaded` (Domain Events). El Shared Kernel define el vocabulario compartido entre contextos.

```ts
// "Airport" — es un concepto de negocio con reglas propias
export class Airport {
  private constructor(
    readonly iataCode: string,   // exactamente 3 letras, regla de negocio
    readonly name: string
  ) {}

  static create(code: string, name: string): Result<Airport> {
    if (code.length !== 3) return Err('Código IATA inválido');
    return Ok(new Airport(code.toUpperCase(), name));
  }
}
```

**Relacionado con**: Bounded Context, Aggregate Root, Value Object, Domain Event, Domain-Centric Layered, Shared Kernel

---

### 2. Domain-Centric Layered Architecture

**Categoría**: Patrón de organización de código

**Definición**: Patrón arquitectónico donde el código de cada módulo se organiza en capas concéntricas con el dominio en el centro. Regla de dependencias estricta: solo hacia adentro — la presentación puede conocer la infraestructura, la infraestructura puede conocer el dominio, pero el dominio no conoce nada externo. Las 4 capas canónicas son: **domain** (reglas de negocio puras), **application** (orquestación de casos de uso), **infrastructure** (adaptadores a sistemas externos), **presentation** (componentes UI).

**En este proyecto**: Cada MFE sigue esta estructura internamente. La capa `domain/` de `search-mfe` contiene `SearchQuery` con sus invariantes sin ningún import de React ni de HTTP. La capa `infrastructure/` contiene `AmadeusAdapter`. *Nota: el proyecto está evaluando simplificar las capas `application/` e `infrastructure/` — ver análisis de adaptación DDD.*

**Ejemplo concreto**:
```
search-mfe/src/
  domain/          ← sin imports externos (React, fetch, etc.)
    SearchQuery.ts
    Airport.ts
  application/     ← orquesta domain + infrastructure (use cases)
    SearchFlights.ts
  infrastructure/  ← implementaciones concretas de APIs externas
    AmadeusAdapter.ts
  presentation/    ← componentes React
    SearchForm.tsx
```

**Relacionado con**: Domain-Driven Design, Bounded Context, Repository/Port, MFE

---

### 3. MFE / Micro-Frontend (Micro-Frontend)

**Categoría**: Arquitectura MFE

**Definición**: Un Micro-Frontend es una unidad de despliegue independiente que encapsula una parte acotada de la interfaz de usuario. Cada MFE es desarrollado, testeado y desplegado por separado, y se integra en tiempo de ejecución en una shell host. El patrón extiende los principios de microservicios al frontend.

**En este proyecto**: `asse-travel-shop` contiene dos MFEs React 18 CSR — `search-mfe` (formulario de búsqueda de vuelos) y `results-mfe` (listado de resultados). Ambos se integran en la shell Next.js 14 (App Router) en tiempo de ejecución vía Module Federation.

**Ejemplo concreto**:
```ts
// Shell: consumidor del MFE
import SearchMFE from 'search-mfe/SearchWidget';

// search-mfe: expone su punto de entrada
// webpack.config.js → exposes: { './SearchWidget': './src/SearchWidget' }
```

**Relacionado con**: Module Federation, Bounded Context, Shared Kernel

#### Escenario: Integración de MFE en la shell

- GIVEN que la shell Next.js arranca en el servidor
- WHEN carga la ruta de búsqueda
- THEN el `search-mfe` se carga en el cliente como módulo federado sin afectar el SSR de la shell

---

### 4. Module Federation (Federación de Módulos)

**Categoría**: Arquitectura MFE

**Definición**: Mecanismo de Webpack (y Rspack) que permite a aplicaciones JavaScript independientes exponer y consumir módulos entre sí en tiempo de ejecución, sin requerir un bundle compartido en tiempo de compilación. Cada aplicación decide qué expone (`exposes`) y qué consume remotamente (`remotes`).

**En este proyecto**: La shell Next.js actúa como `host` y declara `search-mfe` y `results-mfe` como `remotes`. Cada MFE declara su punto de entrada en `exposes`. Las dependencias compartidas (React, React DOM) se configuran en `shared` para evitar duplicados.

**Ejemplo concreto**:
```js
// next.config.js de la shell
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    search_mfe: 'search_mfe@http://localhost:3001/remoteEntry.js',
    results_mfe: 'results_mfe@http://localhost:3002/remoteEntry.js',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});
```

**Relacionado con**: MFE, Shared Kernel

#### Escenario: Carga de módulo remoto

- GIVEN que `search_mfe` está corriendo en `localhost:3001`
- WHEN la shell importa `search_mfe/SearchWidget`
- THEN Webpack resuelve el módulo desde `remoteEntry.js` en tiempo de ejecución sin rebuildear la shell

---

### 5. Bounded Context (Contexto Delimitado)

**Categoría**: DDD

**Definición**: Un Bounded Context es un límite explícito dentro del cual un modelo de dominio específico es válido y consistente. Es la unidad principal de modularización en DDD.

**En este proyecto**: El proyecto tiene dos Bounded Contexts: **Búsqueda** (`search-mfe`) — responsable del formulario, destino, fechas y pasajeros — y **Resultados** (`results-mfe`) — responsable de los itinerarios, precios y selección de vuelo. Cada MFE encapsula su propio Bounded Context.

**Ejemplo concreto**:
```
src/
  search/          ← Bounded Context: Búsqueda
    domain/
    application/
    infrastructure/
    presentation/
  results/         ← Bounded Context: Resultados
    domain/
    application/
    infrastructure/
    presentation/
```

**Relacionado con**: Aggregate Root, Value Object, Shared Kernel, MFE

#### Escenario: Modelo de dominio dentro de su contexto

- GIVEN que existe una entidad `Flight` en el contexto `results`
- WHEN el contexto `search` necesita referirse a un vuelo
- THEN MUST usar su propio tipo o un DTO de integración — no importar directamente la entidad del contexto `results`

#### Escenario: Cambio de modelo en un contexto

- GIVEN que se modifica la entidad `Passenger` en el contexto `search`
- WHEN se ejecutan los tests del contexto `results`
- THEN los tests de `results` NO DEBEN fallar por ese cambio

---

### 6. Aggregate Root (Raíz de Agregado)

**Categoría**: DDD

**Definición**: Un Aggregate Root es la entidad principal de un agregado — un cluster de objetos de dominio que se trata como una unidad de consistencia. Toda modificación al agregado DEBE pasar por su raíz, que garantiza las invariantes del dominio. Solo el Aggregate Root tiene identidad global.

**En este proyecto**: En el contexto `search`, `SearchQuery` es el Aggregate Root — encapsula origen, destino, fechas y pasajeros, y valida que la combinación sea coherente. En `results`, `FlightResults` agrupa las ofertas de vuelo.

**Ejemplo concreto**:
```ts
// domain/search/SearchQuery.ts
export class SearchQuery {
  private constructor(
    readonly origin: Airport,      // Value Object
    readonly destination: Airport, // Value Object
    readonly dates: TravelDates,   // Value Object
    readonly passengers: Passengers
  ) {}

  static create(params: SearchQueryParams): Result<SearchQuery> {}
}
```

**Relacionado con**: Value Object, Domain Event, Bounded Context, Repository/Port

#### Escenario: Creación válida de un agregado

- GIVEN que origin, destination, dates y passengers son válidos
- WHEN se llama a `SearchQuery.create(params)`
- THEN se retorna un `SearchQuery` válido con todas sus invariantes satisfechas

#### Escenario: Creación inválida de un agregado

- GIVEN que origin y destination son el mismo aeropuerto
- WHEN se llama a `SearchQuery.create(params)`
- THEN MUST retornar un error de dominio sin crear el agregado

---

### 7. Value Object (Objeto de Valor)

**Categoría**: DDD

**Definición**: Un Value Object es un objeto de dominio inmutable que se identifica por el valor de sus atributos, no por una identidad única. Dos Value Objects con los mismos atributos son equivalentes. Encapsulan lógica de validación y comportamiento relacionado con el concepto que representan.

**En este proyecto**: `Airport` (código IATA + nombre), `TravelDates` (fecha de salida + retorno opcional) y `PassengerCount` (adultos, niños, bebés) son Value Objects dentro del Aggregate Root `SearchQuery`.

**Ejemplo concreto**:
```ts
// domain/search/Airport.ts
export class Airport {
  private constructor(
    readonly iataCode: string,
    readonly name: string
  ) {}

  static create(code: string, name: string): Result<Airport> {
    if (code.length !== 3) return Err('IATA code must be 3 characters');
    return Ok(new Airport(code.toUpperCase(), name));
  }

  equals(other: Airport): boolean {
    return this.iataCode === other.iataCode;
  }
}
```

**Relacionado con**: Aggregate Root, Bounded Context

#### Escenario: Igualdad de Value Objects

- GIVEN dos instancias de `Airport` con el mismo código IATA
- WHEN se comparan con `equals()`
- THEN MUST retornar `true` aunque sean instancias distintas

#### Escenario: Inmutabilidad del Value Object

- GIVEN una instancia de `Airport` creada correctamente
- WHEN se intenta modificar `iataCode` directamente
- THEN el sistema MUST prevenir la mutación (readonly en TypeScript / Object.freeze)

---

### 8. Anti-Corruption Layer (Capa Anti-Corrupción)

**Categoría**: Patrón de integración

**Definición**: Una Anti-Corruption Layer (ACL) es una capa de traducción que aísla el modelo de dominio propio de los modelos de sistemas externos. Convierte las respuestas del sistema externo al lenguaje del dominio local, evitando que conceptos y estructuras ajenos "contaminen" el modelo interno.

**En este proyecto**: La API de autocompletado de Amadeus retorna una estructura propia (`amadeus.location`). La ACL (`AmadeusLocationAdapter`) traduce esa respuesta a `Airport` (Value Object del dominio `search`) antes de que llegue a la capa de aplicación.

**Ejemplo concreto**:
```ts
// infrastructure/search/adapters/AmadeusLocationAdapter.ts
export class AmadeusLocationAdapter implements LocationPort {
  async suggestAirports(query: string): Promise<Airport[]> {
    const raw = await this.amadeusClient.locations(query);
    return raw.data.map(loc =>
      Airport.create(loc.iataCode, loc.name).getOrThrow()
    );
  }
}
```

**Relacionado con**: BFF, Repository/Port, Value Object

#### Escenario: Traducción de respuesta de Amadeus

- GIVEN que Amadeus retorna `{ iataCode: 'MAD', name: 'Adolfo Suárez Madrid–Barajas' }`
- WHEN el adaptador procesa la respuesta
- THEN MUST retornar un `Airport` válido del dominio interno, sin exponer la estructura de Amadeus a la capa de aplicación

#### Escenario: Respuesta inválida de Amadeus

- GIVEN que Amadeus retorna un ítem con `iataCode` nulo o malformado
- WHEN el adaptador intenta crear el `Airport`
- THEN MUST descartar el ítem y no propagar la estructura inválida al dominio

---

### 9. BFF (Backend for Frontend)

**Categoría**: Infraestructura

**Definición**: Un Backend for Frontend es un servicio intermediario diseñado específicamente para las necesidades de un cliente frontend concreto. Agrega, transforma y optimiza datos de múltiples APIs backend para reducir la cantidad de llamadas y el over-fetching en el cliente. Cada cliente (web, móvil) puede tener su propio BFF.

**En este proyecto**: El BFF de `asse-travel-shop` orquesta las llamadas a la API de vuelos y la API de Amadeus, expone endpoints REST adaptados a las necesidades de `search-mfe` y `results-mfe`, y abstrae la complejidad de los sistemas backend del frontend.

**Ejemplo concreto**:
```
GET /api/flights/search?origin=MAD&destination=BCN&date=2026-06-01&adults=2
→ BFF agrega: tarifas + disponibilidad + equipaje incluido
→ Retorna: FlightSearchResult[] adaptado al contrato del results-mfe
```

**Relacionado con**: Anti-Corruption Layer, Repository/Port, MFE

#### Escenario: Búsqueda de vuelos a través del BFF

- GIVEN que `search-mfe` tiene un `SearchQuery` válido
- WHEN envía la petición al BFF
- THEN el BFF MUST retornar resultados en el contrato esperado por `results-mfe` sin exponer detalles de las APIs backend

---

### 10. Domain Event (Evento de Dominio)

**Categoría**: DDD

**Definición**: Un Domain Event representa algo que ocurrió en el dominio que es relevante para otras partes del sistema. Es inmutable y describe un hecho de negocio. Se utiliza para desacoplar bounded contexts (MFEs) y coordinar efectos secundarios sin crear dependencias directas.

**En este proyecto**: `SearchSubmitted` es un Domain Event emitido cuando el usuario completa y envía el formulario de búsqueda. Permite que `results-mfe` reaccione al evento sin conocer la implementación de `search-mfe`. La coordinación se realiza a través de URL query params como bus de integración cross-MFE.

**Ejemplo concreto**:
```ts
// domain/search/events/SearchSubmitted.ts
export class SearchSubmitted {
  readonly occurredAt: Date;
  constructor(
    readonly searchQuery: SearchQuery,
  ) {
    this.occurredAt = new Date();
  }
}

// Integración cross-MFE via URL:
// /results?origin=MAD&destination=BCN&date=2026-06-01&adults=2
```

**Relacionado con**: Aggregate Root, Bounded Context, Shared Kernel

#### Escenario: Emisión de evento al enviar búsqueda

- GIVEN que el usuario completa el formulario con datos válidos
- WHEN hace submit
- THEN `search-mfe` MUST emitir `SearchSubmitted` y actualizar los URL query params correspondientes

#### Escenario: Reacción de results-mfe al evento

- GIVEN que los URL query params contienen una búsqueda válida
- WHEN `results-mfe` detecta el cambio en los params
- THEN MUST iniciar la búsqueda de vuelos sin necesitar una referencia directa a `search-mfe`

---

### 11. Shared Kernel (Núcleo Compartido)

**Categoría**: DDD

**Definición**: Un Shared Kernel es un subconjunto de código o modelo de dominio que dos o más Bounded Contexts comparten explícitamente. Su modificación requiere coordinación entre todos los equipos que lo consumen. Debe mantenerse pequeño y estable para minimizar el acoplamiento.

**En este proyecto**: El Shared Kernel incluye tipos primitivos compartidos entre `search-mfe` y `results-mfe`: el tipo `Airport` (como DTO de integración), constantes de dominio compartidas, y utilidades de serialización de URL query params. Se ubica en un paquete separado del monorepo (`packages/shared-kernel`).

**Ejemplo concreto**:
```
packages/
  shared-kernel/       ← Shared Kernel
    src/
      types/
        AirportDTO.ts  ← DTO compartido (no el Value Object completo)
        PassengerDTO.ts
      utils/
        urlParams.ts   ← serialización/deserialización de query params
```

**Relacionado con**: Bounded Context, MFE, Module Federation, Domain Event

#### Escenario: Uso del Shared Kernel en ambos MFEs

- GIVEN que `AirportDTO` está definido en `packages/shared-kernel`
- WHEN `search-mfe` serializa un `Airport` a query params
- THEN MUST usar `AirportDTO` del Shared Kernel, y `results-mfe` MUST deserializarlo usando el mismo tipo

#### Escenario: Modificación del Shared Kernel

- GIVEN que se necesita agregar un campo a `AirportDTO`
- WHEN se modifica `packages/shared-kernel`
- THEN MUST ejecutarse los tests de ambos `search-mfe` y `results-mfe` antes de mergear el cambio

---

### 12. Repository / Port (Repositorio / Puerto)

**Categoría**: DDD / Infraestructura

**Definición**: Un Repository (o Port en arquitectura hexagonal) es una abstracción que define cómo el dominio accede a datos externos sin conocer los detalles de implementación. El dominio declara la interfaz (Port); la infraestructura provee la implementación concreta (Adapter). Esto invierte las dependencias: la infraestructura depende del dominio, no al revés.

**En este proyecto**: `FlightSearchPort` define el contrato para buscar vuelos. `BffFlightSearchAdapter` lo implementa usando el BFF. El caso de uso `SearchFlightsUseCase` depende de la interfaz, permitiendo testear con un mock sin llamadas HTTP.

**Ejemplo concreto**:
```ts
// domain/results/ports/FlightSearchPort.ts
export interface FlightSearchPort {
  search(query: SearchQuery): Promise<FlightItinerary[]>;
}

// application/results/usecases/SearchFlightsUseCase.ts
export class SearchFlightsUseCase {
  constructor(private readonly flightSearch: FlightSearchPort) {}

  async execute(query: SearchQuery): Promise<FlightItinerary[]> {
    return this.flightSearch.search(query);
  }
}

// infrastructure/results/adapters/BffFlightSearchAdapter.ts
export class BffFlightSearchAdapter implements FlightSearchPort {
  async search(query: SearchQuery): Promise<FlightItinerary[]> { /* HTTP call to BFF */ }
}
```

**Relacionado con**: BFF, Anti-Corruption Layer, Aggregate Root, Bounded Context

#### Escenario: Búsqueda de vuelos via Port

- GIVEN que `SearchFlightsUseCase` recibe un `FlightSearchPort` como dependencia
- WHEN se ejecuta con un `SearchQuery` válido
- THEN MUST delegar la búsqueda al Port sin conocer si la implementación es el BFF real o un stub de test

#### Escenario: Test del caso de uso con Port mockeado

- GIVEN que existe un mock de `FlightSearchPort` que retorna itinerarios fijos
- WHEN se testea `SearchFlightsUseCase` con ese mock
- THEN el test MUST pasar sin hacer llamadas HTTP reales

---
