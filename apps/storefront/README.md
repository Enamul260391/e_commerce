# Storefront

Customer-facing Next.js 15 App Router app. See the [root README](../../README.md) for setup, env vars, demo admin credentials and tenant switching.

## Structure

- `app/` — routes: home, `/category/[slug]`, `/product/[slug]` (alias of `/products/[slug]`), search, cart, checkout, account, `/pages/[slug]`, `/track`
- `components/` — client/server components; all shared primitives come from `@repo/ui`
- `lib/` — Zustand cart/wishlist stores and the server-side tenant resolver
- `middleware.ts` — resolves tenant from custom domain, subdomain, `?tenant=` or cookie
- `e2e/checkout.spec.ts` — Playwright guest checkout flow

## Data

All data comes from `@repo/api-client` (`packages/api-client/src/api.ts` and `admin-api.ts`). No `lib/api.ts` or `lib/mock-data.ts` lives in this app.

## Testing

```bash
pnpm --filter storefront test       # Vitest + Testing Library
pnpm --filter storefront test:e2e   # Playwright (run `pnpm exec playwright install` once)
```
