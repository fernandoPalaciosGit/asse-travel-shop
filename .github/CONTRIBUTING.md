# Guía de contribución — asse-travel-shop

---

## Requisitos previos

| Herramienta | Versión mínima | Verificar |
|-------------|---------------|-----------|
| Node.js | 20 LTS | `node -v` |
| pnpm | 9.x | `pnpm -v` |
| Git | cualquiera | `git -v` |

> Si usás `nvm`: `nvm use` en la raíz del repo activa la versión correcta (`.nvmrc` → Node 20).

---

## Instalación

```bash
git clone <repo-url>
cd asse-travel-shop
pnpm install
```

`pnpm install` resuelve todos los workspaces del monorepo en un único paso.

---

## Modelo de despliegue

El proyecto tiene **cuatro procesos independientes** que deben correr en paralelo:

| Proceso | Puerto | Tecnología | Comando individual |
|---------|--------|-----------|-------------------|
| `apps/shell` | **:3000** | Next.js 14 SSR | `pnpm --filter @asse/shell dev` |
| `apps/search-mfe` | **:3001** | React 18 + Vite | `pnpm --filter @asse/search-mfe dev` |
| `apps/results-mfe` | **:3002** | React 18 + Vite | `pnpm --filter @asse/results-mfe dev` |
| `bff` | **:3003** | Node.js + Express | `pnpm --filter @asse/bff dev` |

Para levantar todo a la vez:

```bash
pnpm dev
```

Turborepo arranca los cuatro procesos en paralelo. La shell estará disponible en `http://localhost:3000`.

---

## Variables de entorno

### Shell (`apps/shell`)

Copiar `apps/shell/env.local.example` a `apps/shell/.env.local`:

```bash
cp apps/shell/env.local.example apps/shell/.env.local
```

| Variable | Default (dev) | Descripción |
|----------|--------------|-------------|
| `NEXT_PUBLIC_SEARCH_MFE_URL` | `http://localhost:3001` | URL del remote search-mfe |
| `NEXT_PUBLIC_RESULTS_MFE_URL` | `http://localhost:3002` | URL del remote results-mfe |
| `NEXT_PUBLIC_BFF_URL` | `http://localhost:3003` | URL del BFF |

### MFEs (`apps/search-mfe`, `apps/results-mfe`)

Copiar `apps/<mfe>/env.example` a `apps/<mfe>/.env`:

| Variable | Default (dev) | Descripción |
|----------|--------------|-------------|
| `VITE_BFF_URL` | `http://localhost:3003` | URL del BFF |

Sin estas variables el proyecto funciona con los defaults de localhost en desarrollo.

---

## Comandos disponibles

```bash
# Desarrollo (todos los procesos en paralelo)
pnpm dev

# Build de producción (todos los workspaces)
pnpm build

# Verificación de tipos TypeScript (strict mode)
pnpm typecheck

# Tests (cuando estén configurados)
pnpm test

# Filtrado por workspace
pnpm --filter @asse/shell dev
pnpm --filter @asse/bff dev
pnpm --filter @asse/search-mfe build
```

---

## Flujo de trabajo Git

```
main          ← rama de producción (nunca tocar directamente)
  └── develop ← rama de integración
        └── feature/<descripción>   ← trabajo nuevo
        └── fix/<descripción>       ← correcciones
        └── docs/<descripción>      ← solo documentación
```

1. Crear rama desde `develop`:
   ```bash
   git checkout develop
   git checkout -b feature/mi-cambio
   ```
2. Hacer commits atómicos con [Conventional Commits](https://www.conventionalcommits.org/).
3. Abrir PR hacia `develop`.

---

## Verificación antes de abrir un PR

```bash
pnpm typecheck   # debe pasar con cero errores
pnpm build       # todos los workspaces deben compilar
```
