# RideGrid

RideGrid is a full‑marketplace vehicle rental platform inspired by Turo, built for a production‑ready hackathon deployment. It supports instant booking, host onboarding, real‑time messaging, reviews, admin analytics, and a polished, modern UI.

## Highlights

- Marketplace model with instant‑book flow.
- Real‑time messaging between host and renter.
- Reviews allowed only after completed bookings.
- Host dashboard with fleet, revenue, and booking metrics.
- Admin dashboard with conversion, revenue, and payout analytics.
- Verification flow with temporary license validation rule.
- Strict Supabase RLS for data isolation.
- Stripe test checkout flow wired for future expansion.

## Tech Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth + Storage + Realtime)
- Stripe (test mode)
- Vitest

## Local Setup

Requirements:
- Node.js `>= 18.17.0`
- Supabase project with database + storage enabled
- Stripe test keys

Install dependencies:
```bash
npm install
```

Create `.env.local` in the project root:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
RESEND_API_KEY=optional_resend_key
RESEND_FROM=optional_sender_value
```

Run the app:
```bash
npm run dev
```

## Supabase Setup

Run the schema, RLS, and triggers:
- `supabase/schema.sql`
- `supabase/rls.sql`
- `supabase/triggers.sql`

Storage buckets required:
- `vehicle-images` (public)
- `profile-avatars` (public)
- `verification-docs` (private)

Ensure storage policies are configured for these buckets as defined in `supabase/rls.sql`.

## Seeding Data

Seed the database with listings and hosts:
```bash
npm run seed
```

Reset and reseed:
```bash
npm run reset-seed
```

Verify data:
```bash
npm run verify-db
npm run check-vehicles
```

## Scripts

- `npm run dev` Start local dev server.
- `npm run build` Production build.
- `npm run start` Start production server.
- `npm run lint` Run Next.js lint.
- `npm run test` Run Vitest suite.
- `npm run seed` Seed Supabase.
- `npm run reset-seed` Clear and reseed.
- `npm run verify-db` Validate schema/data.
- `npm run check-vehicles` Quick sanity check for listings.

## Key Routes

- `/` Marketplace landing page.
- `/search` Search and filters.
- `/vehicles/:id` Vehicle detail.
- `/bookings` Trips list.
- `/bookings/:id` Trip detail.
- `/messages` Realtime chat.
- `/messages/inbox` Conversation list.
- `/host/dashboard` Host metrics.
- `/host/vehicles` Host fleet.
- `/host/vehicles/:id` Host edit.
- `/admin` Admin analytics.
- `/profile` Profile settings.
- `/settings` Account settings.

## Booking Policies

RideGrid policies are non‑cancellable and non‑refundable. The checkout flow currently sends users to Stripe test checkout.

## Verification Rule

Driver license validation rule:
- Must start with `bacancy`

This is a temporary rule that can be replaced with real verification logic.

## Deployment

Recommended platform: Vercel.

Notes:
- Set all env vars in Vercel project settings.
- Configure `admin.yourdomain.com` to point to the same deployment and route to `/admin`.
- Ensure Supabase keys are properly scoped and `SUPABASE_SERVICE_ROLE_KEY` is server‑only.

## Testing

Run unit tests:
```bash
npm run test
```

Run end-to-end tests (Playwright):
```bash
npm run test:e2e
```

Required env vars for authenticated E2E flows:
```bash
E2E_USER_EMAIL=your_test_user_email
E2E_USER_PASSWORD=your_test_user_password
E2E_HOST_EMAIL=your_test_host_email
E2E_HOST_PASSWORD=your_test_host_password
E2E_ADMIN_EMAIL=your_test_admin_email
E2E_ADMIN_PASSWORD=your_test_admin_password
```

Run lint:
```bash
npm run lint
```

## Notes For Review

- OAuth providers are currently removed.
- Messaging uses Supabase Realtime channel subscriptions.
- Stripe flow is test‑mode ready and can be expanded with webhooks.

## License

Proprietary for the RideGrid hackathon project.
