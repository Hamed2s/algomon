# AlgoMon (الگومان)

Store for MetaTrader 5 robots, indicators and tools, with a community section for ideas.
Next.js (App Router) + PostgreSQL. Persian, right-to-left.

## Run it

1. `cp .env.example .env.local` and set `DATABASE_URL`.
2. `npm install`
3. `npm run db:migrate` creates the tables.
4. `npm run db:seed` loads **sample** products and ideas (development only; it refuses in production).
5. `npm run dev`, or `npm run build` then `npm run start`.

`npm test` checks number formatting and the rules the database enforces. `npm run lint` lints.

## What is built

- Home: three top-ranked robots, most-discussed ideas of the week, newest products with tabs.
- Robots, Indicators, Tools: subgroup and access filters, five sort orders, all kept in the address
  (`/robots?sub=auto&trial=1&sort=cheap`). Robots also has the 1-100 ranking view (`/robots?view=rank`).
- Product page (read-only for now).
- Header with subgroup menus, light/dark theme (starts from the device, then remembers the choice).
- Accounts: sign in with a six-digit one-time code sent to an email address or an Iranian mobile number.
  No passwords. The first sign-in creates the account, then asks for a display name.
- Admin setting (`/admin/settings`) to turn email sign-in and mobile sign-in on or off; at least one stays on.

Not built yet: licences and trials, checkout (rial and USDT gateways), reviews and stars,
community pages, the rest of the user panel and admin panel. `/community` is a placeholder.

## Accounts

- Codes last 5 minutes, lock after 5 wrong tries, and are stored only as a keyed hash (`AUTH_SECRET`).
- Limits: one code a minute and five an hour per address, thirty an hour per network address.
- Sessions last 30 days; the cookie is http-only and only its hash is stored.
- Sending: no SMS or mail provider is chosen yet. `MESSAGE_MODE=console` writes the code to the server log
  as `[login-code] <channel> <address> <code>`. With any other value the site refuses to "send", so a live
  site never pretends. Add the real providers in `lib/deliver.ts`.
- First admin: sign in once, then `npm run admin:make -- <email or +989xxxxxxxxx>`.

## Where things are

- `db/migrations/` SQL migrations, applied in name order by `scripts/migrate.mjs`.
- `lib/catalog.ts` every catalog query; `lib/fa.ts` Persian number formatting.
- `lib/auth.ts` codes, sessions and the current user; `lib/identifier.ts` reading emails and mobile numbers.
- `lib/chart.js` the 3D chart engine (candles, signals, 11 chart kinds) drawn on a 2D canvas, no 3D library.
- `components/chart-runtime.ts` one animation loop for all charts: still from a fixed angle, playing on hover.
- `components/Motion.tsx` scroll-driven 3D assembly, driven by `data-fx="x y z rotY rotX delay intro"`.
- `app/globals.css` the whole visual system: no cards, 1px rules, heavy headings, thin numerals.

## Decisions still open

These are placeholders in the code until the owner decides:

- USDT to rial rate: read from `settings.usdt_rial_rate`; no live source or rounding rule yet.
- "Most popular" order: rating pulled toward zero when votes are few (`lib/catalog.ts`).
- "Best selling": `products.sales_count`, to be maintained by paid orders once the valid-sale rule is set.
- Weekly idea participants: a rolling 7 days.
- Technical rank formula, licence duration and binding, USDT networks.
- SMS provider and mail server for login codes.
