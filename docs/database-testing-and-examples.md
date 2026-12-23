# Mission X — Database Testing and SQL Examples

This guide adds a repeatable local database test loop for the Release 1 Group A schema. It does not change the existing migration history or introduce Release 2 tables.

## What is included

| File | Purpose |
|---|---|
| `supabase/seed.sql` | Idempotent reference data for institutions and amenities |
| `supabase/tests/database_contract.test.sql` | pgTAP schema, RLS-enablement, public-view and pricing-normalization checks |
| `supabase/examples/marketplace-read-queries.sql` | Read-only SQL examples for discovery, amenities, charges, meal plans and inventory summaries |

The seed deliberately does **not** create Auth users, profiles, roles, properties, inquiries or owner contact details. The `profiles.id` key references `auth.users.id`; inserting fabricated profile identities into shared development data would create confusing test accounts. Create test users through Supabase Auth in a dedicated local environment instead.

## Run the local database

Prerequisites: Docker Desktop running and the Supabase CLI available through this repository's dev dependency.

From the repository root in PowerShell:

```powershell
npm run db:start
npm run db:reset:local
npm run db:test
npx supabase status
```

Equivalent Supabase CLI commands are `npx supabase start`, `npx supabase db reset` and `npx supabase test db`. The npm scripts are convenience aliases; they do not link or target a hosted project.

- `supabase start` starts the local Supabase stack.
- `supabase db reset` recreates the **local** database, applies migrations in timestamp order and loads `supabase/seed.sql` because the project config points to that seed file.
- `supabase test db` runs the pgTAP suite in `supabase/tests`.
- `supabase status` prints the local service URLs and local development keys.

**Warning:** `supabase db reset` is destructive to the local Supabase database. It drops and rebuilds that local database. Do not run it against a linked/hosted project, and do not add `--linked` to this command. It is not a way to reset the hosted `mission-x-dev` project.

Stop the local stack when finished:

```powershell
npm run db:stop
```

## What the automated tests cover

The pgTAP suite currently contains 47 assertions:

1. All 12 Release 1 Group A base tables exist.
2. Row Level Security is enabled on all 12 tables.
3. Both public-safe views exist and use `security_invoker = true`.
4. Public views omit selected private identity, exact-address, internal-inventory, moderation and timestamp columns.
5. Anonymous API grants do not expose private addresses, profiles, role assignments, owner IDs or internal occupied inventory.
6. Inquiry and owner-role RPCs are not executable by anonymous users; public-safe views are selectable.
7. The private charge-normalization function correctly converts per-room and per-person charges for per-bed, per-room and entire-property offerings.
8. A per-room charge is rejected for an entire-property listing.

These are schema-contract and deterministic function tests. They do **not** prove that every policy behaves correctly for anonymous, student, owner and admin JWTs. Continue to follow the RLS matrix and runbook for identity-scoped access tests, Storage tests, concurrent inquiry-limit tests and trusted workflow checks.

## Use the SQL examples

Open `supabase/examples/marketplace-read-queries.sql` in the Supabase SQL Editor or your SQL client. Replace the two UUID placeholders before running queries 3–5.

The examples use `public_properties` and `public_listing_units` for public discovery. Keep exact addresses, private coordinates and owner contact data out of public queries.

**RLS note:** the Supabase SQL Editor commonly runs with a privileged database role. A query returning rows in the SQL Editor is not proof that an anonymous or authenticated API request can read those same rows. Verify access rules using real application sessions/JWTs as well.

## Sample data behaviour

The seed creates a small campus catalogue around the initial Kolkata launch area and a reusable amenity catalogue. It uses stable slugs with `ON CONFLICT` upserts, so repeated local resets do not create duplicate rows.

No demo property is seeded. A property requires a real profile/owner relationship, a listing unit, private details and moderation state. Create those records in a disposable local test account and never describe synthetic data as an inspected, available or verified accommodation listing.

## Current validation status

The test files are committed as a starting test harness. Run the commands above on your local Supabase stack before treating the pgTAP suite as verified. A green result here is not production security certification.
