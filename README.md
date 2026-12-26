# FreshCart

A working single-store grocery project: turn a recipe into a shopping list, compare budget-saving pack swaps, and place a clearly labelled simulated order. Built with Next.js App Router, strict TypeScript, Tailwind, a shadcn-style Radix Button, Lucide, Auth.js, Prisma/PostgreSQL, Zod, React Hook Form, Zustand and Recharts.

## Run locally

Use Node 24 LTS and npm. The default port is **3010** because ports 3000 and 3001 are used by other projects on this machine.

```powershell
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Open http://localhost:3010. The working copy already has a private `.env` and an isolated local Docker PostgreSQL instance named `freshcart-local-db` on port 54329. If Docker has restarted, use `docker start freshcart-local-db` first. The generated local admin credentials are in `.local/admin.env` (ignored by Git). Register a fictional shopper through `/register`.

For a new checkout with Docker running, `npm run db:local` creates the dedicated database and random local secrets **only when `.env` does not already exist**. Then run the migration and seed commands above. It does not reset an existing database.

For Neon instead, copy `.env.example` to `.env`, set `DATABASE_URL` to the pooled connection, `DIRECT_URL` to the direct connection, and a random `AUTH_SECRET` of at least 32 characters. Set `AUTH_URL` to your actual origin. To bootstrap an admin, privately supply `SEED_ADMIN_EMAIL` and a password of at least 12 characters for one seed run, then remove those variables. Never use real payment credentials.

Without a database, public browsing, recipes and guest cart previews use the deterministic fictional catalogue. Accounts and checkout return an actionable setup error rather than creating fake orders.

## Available commands

| Command | Effect |
|---|---|
| `npm run dev` | Development server on 3010 |
| `npm run build` | Generate Prisma client and build production app |
| `npm start` | Production server on 3010 |
| `npm run lint` | ESLint and React rules |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Pure pricing, recipe and budget unit tests |
| `npm run test:e2e` | Playwright desktop and 360px browser journeys; install Chromium with `npx playwright install chromium` first |
| `npm run test:db` | Transaction tests in a separate local `freshcart_checks` database; refuses non-local connection targets |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Create a development migration |
| `npm run db:deploy` | Apply committed migrations without resetting data |
| `npm run db:seed` | Deterministic catalogue upserts; existing stock is preserved |
| `npm run db:local` | Create a new private local Docker database configuration |
| `npm run format` | Format application and test source |

Browser tests create fictional users and orders and can exercise the private seeded admin when `.local/admin.env` or explicit bootstrap environment variables are present. They never erase a shared database. `TEST_BASE_URL` can point to an already running **test** deployment; do not run write tests against a real store.

## Quick demonstration

1. Register and add a fictional Indian address in Account.
2. Open Tomato rice, keep four servings and tick sunflower oil as already in your pantry.
3. Add the list: ₹102 subtotal, ₹132 delivered. In Cart, set a ₹120 budget to see 110% used and a ₹12 excess.
4. To demonstrate a swap, replace Everyday Rice 500 g with Premium Rice 500 g, then apply the ₹15 saving offered in Smart swaps.
5. Raise the budget to ₹150, continue to checkout, select your address and place a simulated order. Try failure, start a new attempt, then simulate success.
6. Print the watermarked invoice. In a separate admin session, advance the order through Packed, Shipped and Delivered. Refresh the shopper's timeline.

## Implementation notes

Shared pure functions live in `src/lib/domain.ts`. Server Components read `src/server/catalog.ts` directly; route handlers reuse domain services. Authenticated carts use version checks, and checkout/cancellation use serializable PostgreSQL transactions and conditional stock updates. Receipts store original prices, product names and addresses. The admin role is rechecked against the database.

Original SVG product artwork is in `public/products`; regenerate it with `npx tsx scripts/artwork.ts`. Optional admin photo uploads require the three Cloudinary variables and accept verified JPEG, PNG or WebP files up to 2 MB. SMTP settings enable password-reset email. Without SMTP, reset links are printed only in local development; production never prints them.

## Verification and limits

See [PROGRESS.md](PROGRESS.md) for executed checks. PostgreSQL was verified locally; a remote Neon connection and external deployment have not been tested. Cloudinary and SMTP integrations are implemented but were not exercised with external credentials. Request throttling is process-local, suitable for this local classroom demo; use a shared limiter before operating multiple server instances. Auth.js uses its current v5 beta credentials implementation. Patched dependency overrides are pinned in `package-lock.json` and the checked dependency audit reports zero vulnerabilities.

No external publishing was performed. See [DEPLOYMENT.md](DEPLOYMENT.md) when ready to configure a private Vercel demo.

## Project map

| Read | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) and [RULES.md](RULES.md) | How to build and maintain the app |
| [PRD.md](PRD.md) and [UI.md](UI.md) | Features, screens and interactions |
| [DATABASE.md](DATABASE.md) and [API.md](API.md) | Data and server contracts |
| [DATASET.md](DATASET.md) | Seed catalogue, photos and recipes |
| [PAYMENTS.md](PAYMENTS.md) | Local Dodo checkout simulation |
| [SECURITY.md](SECURITY.md) and [TESTING.md](TESTING.md) | Guardrails and acceptance tests |
| [DEPLOYMENT.md](DEPLOYMENT.md) and [DEMO.md](DEMO.md) | Vercel setup and classroom walkthrough |

The simulator never connects to Dodo Payments. It is independent of the provider's hosted test environment. All prices, orders and receipts are fictional.
