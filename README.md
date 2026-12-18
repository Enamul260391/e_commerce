# Ecom Platform (multi-tenant)

```
apps/storefront   Next.js customer shop         (port 3000)
apps/admin        Next.js tenant + platform admin (port 3001)
packages/ui       Shared UI: Button, Modal, Drawer, Toast, Tabs, ...
packages/api-client  Data layer (mock now) + admin mutations + pricing/format
packages/types    Backend-agnostic DTOs (Laravel/Rust will return these)
```

## Setup
```bash
pnpm install
pnpm dev                 # turbo: storefront + admin
pnpm --filter storefront test:e2e   # Playwright (needs `pnpm exec playwright install` once)
pnpm --filter @repo/ui test         # Vitest
```

## Demo login (admin)
`http://localhost:3001/login` → যেকোনো ইমেইল, ৬+ অক্ষরের পাসওয়ার্ড, রোল বাছাই করুন।
Super admin দেখতে রোল "প্ল্যাটফর্ম অ্যাডমিন" নিন।

## Tenants
Storefront: `?tenant=urban` বা `urban.example.com`। Desh Store ডিফল্ট।

## Known limits (ডেমো)
- সব ডেটা in-memory mock। Storefront আর admin আলাদা process-এ চলে, তাই admin-এ বদল storefront-এ দেখাবে না যতক্ষণ না একই backend সংযুক্ত হয়।
- Login পাসওয়ার্ড যাচাই করে না। Cookie-ভিত্তিক রোল ডেমো মাত্র।
- ছবি আপলোড S3/R2-তে যায় না। Form-এর preview শুধু ব্রাউজারে।
- Settings ও স্টাফ যোগ করা এখনো সংরক্ষণ হয় না।
- Admin-এ ক্যাটেগরি এখনো সমতল তালিকা (নেস্টেড ট্রি বাকি)।
- Backend (Laravel/Rust) সংযুক্তির আগে `packages/api-client` এর function bodies বদলাতে হবে।
