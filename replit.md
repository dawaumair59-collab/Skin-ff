# DermaCare

A full-stack skin health e-commerce platform for India — personalized skincare recommendations, curated product kits, cart, checkout, and progress tracking, inspired by Traya Health.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed quiz questions, products, and kits
- Required env: `DATABASE_URL` — Postgres connection string, `JWT_SECRET`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind CSS + shadcn/ui

## Where things live

- `lib/db/src/schema/` — all DB schemas (users, products, quiz, routines, consultations, progress, ecommerce)
- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas from OpenAPI (do not edit)
- `artifacts/api-server/src/routes/` — all Express route handlers
- `artifacts/skin-client/src/pages/` — all frontend pages
- `scripts/src/seed.ts` — database seed script

## Architecture decisions

- Contract-first API via OpenAPI → Orval codegen (React Query hooks + Zod schemas auto-generated)
- JWT in localStorage (`dermaCare_token`); `setAuthTokenGetter` auto-attaches Bearer token to all API calls
- Indian ₹ pricing throughout — products ₹299–₹899, kits ₹1399–₹1787
- Kits are bundles of products with their own pricing and concern tags (not Prisma — uses Drizzle ORM)
- API server uses `zod/v4` (not `zod` bare) — must add `"zod": "catalog:"` to any package that imports it directly
- esbuild bundles the API server — all imports must be resolvable as listed dependencies

## Product

- **Skin quiz** — 10-question diagnostic that generates a personalized skin analysis
- **Shop** — browse 12 products + 4 curated kits (Acne, Glow, Anti-Aging, Sensitive), filter by category/skin type, add to cart
- **Cart** — persistent cart with quantity controls, price totals, free delivery badge for ₹499+
- **Checkout** — full Indian address form (pincode, state, phone validation), order placed and cart cleared
- **Orders** — order history with status tracking (pending → confirmed → shipped → delivered)
- **Reviews** — per-product star ratings + comments with average rating live-updating
- **Routines** — build morning/evening skincare routines from products
- **Consultations** — book expert consultations
- **Progress tracker** — log skin scores (hydration, clarity, texture) over time
- **Dashboard** — streak days, skin score, recommended products

## User preferences

- Indian market: all pricing in ₹ (Indian Rupees), Indian brand names (Minimalist, Dot & Key, Pilgrim, Suganda, Plum, Dr. Sheth's)
- Use Drizzle ORM, NOT Prisma. Use `DATABASE_URL` (Replit built-in PostgreSQL), NOT Supabase
- `zod/v4` import style throughout

## Gotchas

- After any schema change: run `pnpm --filter @workspace/db run push`, then `pnpm --filter @workspace/api-spec run codegen`
- The seed script uses product names to look up kit associations — if product names change, re-seed kits too
- `kit_products` and `cart_items` rows can become orphaned if the above order isn't followed
- esbuild resolves imports by package.json `dependencies` — zod must be listed explicitly in api-server/package.json

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
