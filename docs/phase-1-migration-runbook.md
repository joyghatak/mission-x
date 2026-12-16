# Mission X — Group A Migration Runbook

**Migration:** `20261215000100_core_marketplace.sql`\
**Release:** 1 — Core Marketplace\
**Status:** Prepared for development-project validation; not yet applied to Supabase.

## Prerequisites

- A **fresh Supabase development project**. Do not test the first run against production.
- Supabase Auth and Storage enabled (the standard Supabase project services).
- PostgreSQL 15 or later because the public-safe views use `security_invoker = true`.
- Keep the `private` schema out of the schemas exposed through the Supabase Data API. The application uses its helper functions indirectly through RLS and trusted database functions.
- This migration creates the Group A tables, policies, triggers, views and two property-photo buckets. It assumes the standard Supabase `auth` and `storage` schemas already exist.

## Bootstrap the first administrator

After the first trusted administrator has signed up and the Auth trigger has created their profile, use the Supabase SQL Editor as the project database owner to insert the initial admin role for that exact Auth user UUID:

```sql
insert into public.user_roles (user_id, role)
values ('<AUTH_USER_UUID>', 'admin')
on conflict do nothing;
```

Replace the placeholder with the UUID from Supabase Authentication. Do not expose an admin-assignment RPC to ordinary users. This bootstrap is a one-time privileged operation.

## Apply

1. Add the migration file to `supabase/migrations/` in the Mission X repository.
2. Link the local Supabase CLI project to the new development project, or open the Supabase SQL Editor for that project.
3. Apply the entire migration as one transaction. Do not split it into fragments: the migration uses deferred checks so listing-unit configuration and charge/meal rows can be validated together.
4. Confirm the migration completed and the 12 Group A tables have RLS enabled before connecting the Next.js app.
5. Run the RLS, storage, role, pricing-matrix, archived-unit and inquiry tests in `phase-1-rls-matrix.md`.

The migration is a one-time initial schema migration, not an idempotent patch script. Do not rerun it after a successful apply. Use a new forward migration for later changes.

## Before Release 1 launch

- `profiles.verification_status` begins as `unverified`. The inquiry RPC requires `provisional` or `verified` plus a phone confirmed by Supabase Auth. Until the Release 2 student-verification workflow exists, an administrator must provision this status through a trusted manual process. Never let the client update it.
- The inquiry limit is currently 10 per user per India-local calendar day. This is a provisional product setting, not a researched market requirement.
- Public listing photos are intentionally served from the public `property-photos` bucket. Anyone who has a public object URL can download that image; random UUID paths reduce guessability but do not make the files private. Only approved photos should be copied there by a trusted server/admin operation.
- `draft-property-photos` is private. Student and stay verification proof buckets are specified for Release 2 and are not created by this Group A migration.
- The 30-day minimum verified-stay duration is a proposed Release 2 rule and remains subject to product confirmation before the Group B migration.

## Validation status

The SQL has received a structural/manual review for table count, RLS enablement, grants, helper-function exposure, privacy separation, charge-basis conversion, archive behavior and bucket policies. It has **not** been parsed or executed by a PostgreSQL engine in this environment, and it has not been tested against a live Supabase project. Treat the first application as a development validation run and fix any engine-specific errors before production use.
