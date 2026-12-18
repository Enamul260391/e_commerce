# Storefront (frontend, mock data)

Next.js 15 App Router, TypeScript, Tailwind. Backend সংযুক্ত হওয়ার আগ পর্যন্ত সব ডেটা mock।

```bash
pnpm install        # বা npm install
pnpm dev            # http://localhost:3000
```

## Tenant switching
- Subdomain: `urban.example.com` → Urban Kicks theme (production)
- Local: `http://localhost:3000/?tenant=urban` → Urban Kicks theme
- Default: Desh Store

## Structure
- `middleware.ts`: tenant resolve করে `x-tenant` header সেট করে
- `lib/types.ts`: backend-agnostic DTO। Laravel বা Rust একই shape return করবে
- `lib/mock-data.ts`: ২ tenant, ৮ ক্যাটেগরি, ৪০ পণ্য, ৫ গ্রাহক, ৩ কুপন, ১০ অর্ডার
- `lib/api.ts`: একমাত্র data-access layer। এখানে `fetch()` বসালে UI বদলাবে না
- `lib/pricing.ts`: ডেলিভারি, কুপন, মোট হিসাব
- `lib/cart-store.ts`: Zustand + localStorage persist (`cart-v1`)
- `tailwind.config.ts` + `app/globals.css`: design tokens। Tenant theme শুধু CSS variable বদলায়

## এখনো নেই
Admin app, monorepo (pnpm workspaces/Turborepo), shadcn/ui, React Hook Form + Zod, next-intl, Drawer/Modal/Toast, Vitest/Playwright, ESLint/Husky, wishlist persistence, price/size filter sidebar, mobile filter drawer।
