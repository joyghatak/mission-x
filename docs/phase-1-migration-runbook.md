# Mission X — Group A Migration Runbook

**Release:** 1 — Core Marketplace  
**Development migration status:** Applied to the `mission-x-dev` Supabase project and reconciled on 17 December 2026.  
**Production status:** Not approved or represented as production-ready.

## Migration history

The development database has these three forward migrations:

1. `20261215000100_core_marketplace.sql` — initial Group A schema, views, policies, functions/triggers and property-photo buckets.
2. `20261216065335_revoke_unneeded_anon_listing_columns.sql` — removes unnecessary anonymous SELECT access to internal listing inventory and timestamp columns.
3. `20261216070407_align_inquiry_visibility_with_public_listings.sql` — makes inquiry creation enforce the same public-visibility rules as public listing discovery.

The initial migration is a one-time schema migration, not an idempotent patch script. Do not rerun it after a successful apply. Make future database changes through new, timestamped forward migrations.

## Prerequisites for a new environment

- Use a separate Supabase development project. Do not test the initial migration against production.
- Supabase Auth and Storage must be enabled (standard Supabase project services).
- PostgreSQL 15 or later is required because public-safe views use `security_invoker = true`.
- Keep the `private` schema out of the schemas exposed through the Supabase Data API.
- The migration assumes the standard Supabase `auth` and `storage` schemas exist.

## Bootstrap the first administrator

After the first trusted administrator has signed up and the Auth trigger has created their profile, use the Supabase SQL Editor as the project database owner to insert the admin role for that exact Auth user UUID:

```sql
insert into public.user_roles (user_id, role)
values ('<AUTH_USER_UUID>', 'admin')
on conflict do nothing;
```

Replace the placeholder with the UUID from Supabase Authentication. Do not expose an admin-assignment RPC to ordinary users. This bootstrap is a one-time privileged operation.

## Applying migrations to a development project

1. Add the migration file to `supabase/migrations/` in the Mission X repository.
2. Link the local Supabase CLI project to the intended development project, or use the Supabase SQL Editor when following the reviewed migration procedure.
3. Apply each migration in timestamp order.
4. Confirm each migration completed before moving to the next.
5. Run the reconciliation and focused security checks described below.

Never apply an initial migration to a database that already contains its schema. Do not edit deployed migration files to make later corrections; create a new forward migration instead.

## Verified development-project reconciliation — 17 December 2026

The development database was checked after the three migrations were applied. The final reconciliation returned **23 of 23 checks as PASS**, covering:

| Area | Verified result |
|---|---|
| Migration history | 3 of 3 expected migrations |
| Group A base tables | 12 of 12 present with RLS enabled |
| Public-safe views | 2 of 2 present with `security_invoker = true` |
| Property photo buckets | 2 of 2 present with expected private/public settings |
| Guard triggers | 4 of 4 checked guard triggers enabled |
| Anonymous listing column grants | Unneeded inventory/timestamp access revoked |
| Inquiry RPC | Visibility check present; security-definer configuration and role grants checked |

Additional focused checks confirmed that profile updates are restricted to approved profile fields, private property details are not selectable by anonymous users, and the public listing views do not expose exact private addresses, exact coordinates or owner contact fields.

These results establish the development database reconciliation described above. They are not a penetration test, a full end-to-end application test, or production security certification. Repeat the checks after any schema, grants, RLS, storage-policy or trusted-function change.

## Storage rules

- `draft-property-photos` is private. Owners can upload draft images only under their property UUID folder using a random UUID filename and an allowed image extension.
- `property-photos` is public for approved listing images. Anyone with a public object URL can download an image; UUID paths reduce guessability but do not make public objects private.
- Only approved photos should be copied to the public bucket by a trusted server/admin workflow.
- Student and stay verification proof buckets are Release 2 design items; they are not created by the Group A migration.

The development demo property and its AI-generated images are illustrative only. They remain draft data and must not be described as an actual inspected or verified property.

## Release 1 launch requirements still outstanding

- Connect the Next.js application to Supabase using a browser-safe client configuration and server-side trusted operations where required.
- Implement student and owner authentication flows.
- Implement public discovery against the approved public-safe views.
- Implement owner listing management, photo upload and trusted publication/approval.
- Implement student inquiries and the admin moderation interface.
- Complete application-level tests, responsive checks and deployment review.

The inquiry RPC requires a phone confirmed by Supabase Auth and a student verification status of `provisional` or `verified`. Until the Release 2 student-verification workflow exists, any interim status provisioning must be performed through a trusted administrative process; the client must never update the verification status.

The inquiry limit is currently 10 per user per India-local calendar day. This is a provisional product setting, not a researched market requirement. The 30-day minimum verified-stay duration is a proposed Release 2 rule and remains subject to product confirmation before the Group B migration.
