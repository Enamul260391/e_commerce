# E-Co — multi-tenant e-commerce frontend

A production-grade **frontend-only** multi-tenant storefront and admin panel. The backend is a separate project; `packages/api-client` is a typed adapter currently backed by in-memory mock data. Replacing the adapter bodies with `fetch()` calls is all that is needed to connect a real REST API.

## Packages

```text
apps/storefront        Customer shop                  (port 3000) — http://localhost:3000/
apps/admin             Tenant + platform admin        (port 3001) — proxied at http://localhost:3000/admin
packages/ui            Shared UI primitives (shadcn/ui-style Radix components + custom primitives)
packages/types         Backend-agnostic DTOs
packages/api-client    Typed public + admin data adapter, pricing, formatting, mock seed data
packages/config        Design tokens (single CSS file), Tailwind preset, i18n catalogs, domain map
```

## Setup

```bash
pnpm install
pnpm dev            # turbo: storefront + admin
```

Other scripts:

```bash
pnpm build          # production build of both apps
pnpm typecheck      # strict TypeScript for all workspaces
pnpm lint           # ESLint (apps + packages)
pnpm test           # Vitest + Testing Library (ui, admin, storefront)
pnpm test:e2e       # Playwright checkout flow (storefront)
pnpm format         # Prettier
```

Husky runs `turbo typecheck lint` on every commit.

## Environment variables

No variables are required for the demo. For a real backend, use:

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | both apps | Base URL of the REST API (default: mock adapter) |
| `NEXT_PUBLIC_STOREFRONT_URL` | admin | Public storefront origin for "view store" links |
| `ADMIN_ORIGIN` | storefront | Origin used by the `/admin/*` proxy (default `http://localhost:3001`) |
| `NEXT_PUBLIC_ADMIN_URL` | storefront | Admin origin for cross-app links |
| `NEXT_TELEMETRY_DISABLED` | both apps | Optional Next.js telemetry opt-out |

Copy `.env.example` (if present) to `.env.local`. Never commit `.env*.local`.

## Demo login (admin)

`http://localhost:3000/admin/login` (or directly `http://localhost:3001/admin/login`)

| Email | Password | Role |
| --- | --- | --- |
| `owner@deshstore.example` | `demo1234` | owner |
| `manager@deshstore.example` | `demo1234` | manager |
| `staff@deshstore.example` | `demo1234` | staff |
| `super@platform.example` | `demo1234` | super admin |

A password is verified server-side; the resulting role is stored in an httpOnly cookie. Replace `packages/api-client` mutation bodies and `apps/admin/lib/credentials.ts` with real auth when the backend is ready.

## Tenant switching (theming demo)

Two tenants with different brand tokens are seeded:

| Tenant | Brand color | Domain |
| --- | --- | --- |
| Desh Store | teal | `desh.platform.com`, `shop.desh.example` |
| Urban Kicks | indigo | `urban.platform.com`, `kicks.example.com` |

Switch using either:

- `http://localhost:3000/?tenant=urban` (the choice is persisted in a cookie)
- a subdomain such as `urban.localhost:3000` / `urban.example.com`
- a custom domain from `packages/config/src/tenant-domains.ts`

Resolution happens in `apps/storefront/middleware.ts`. The tenant config (name, logo text, colors, font, currency, locale, feature flags) is loaded by `TenantProvider` and applied as CSS variables on `:root`; layouts and components stay shared.

## Internationalization

Bangla is the default; the `EN` / `বাং` switcher in the header writes the `NEXT_LOCALE` cookie. Catalogs live in `packages/config/src/translations.ts` and are consumed through `next-intl` in both apps.

## Mock data

`packages/api-client/src/mock-data.ts` seeds 40 products, 8 categories, 10 orders, 5 customers, 3 coupons, staff, banners and CMS pages. Admin mutations update in-memory arrays for the running process only.

## Known limits

- Mock state is in-memory per process; storefront and admin do not share mutations across processes.
- Demo image uploads go to `apps/admin/public/uploads`, not S3/R2.
- Payment gateways are UI-only; no charge is made.
- Some legacy screens still contain literal Bangla strings; the i18n catalog is the single place to add translations.
