# Mission X — Group A Migration Runbook

**Migration:** `supabase/migrations/20261215000100_core_marketplace.sql`  
**Release:** 1 — Core Marketplace  
**Status:** Prepared for development-project validation; not applied.

## Prerequisites

- Use a fresh Supabase development project, not production.
- Standard Supabase Auth and Storage schemas/services must be present.
- PostgreSQL 15+ is required for `security_invoker = true` views.
- Keep the `private` schema out of schemas exposed through the Supabase Data API.
- Keep service-role/secret keys out of browser code.

## Apply

1. Put the SQL file at the migration path above.
2. Link the local Supabase CLI project to the development project, or use its SQL Editor.
3. Apply as one transaction; do not split into fragments.
4. Confirm 12 Group A tables exist and RLS is enabled on all 12.
5. Run the access, photo storage, charge conversion, inventory/mode-switch, role and inquiry tests in `phase-1-rls-matrix.md`.

This is a one-time initial migration, not an idempotent patch. Use forward migrations for later changes.

## Before Release 1 launch

- Profile verification starts `unverified`. Inquiry requires confirmed phone and `provisional` or `verified` status. Because student evidence verification is Release 2, a trusted admin must provision this status manually after an out-of-band check. Never make this client-editable.
- The 10 inquiries per India-local calendar day limit is provisional and should be revisited with usage data.
- Public `property-photos` assets can be downloaded by anyone with their URL. Only approved, non-sensitive listing images belong there.
- `draft-property-photos` is private. Student and stay proof buckets are Release 2 and are not created by this migration.
- The proposed 30-day review eligibility rule is not final and belongs to Release 2 decisions.

## Validation status

The migration received structural/manual review: 12 tables, 12 RLS-enabled tables, 33 policies, 29 triggers, 32 functions and two public-safe views. Static checks found no duplicate policy/trigger names, no missing empty search_path on SECURITY DEFINER functions, no direct API grant on the arbitrary-user role helper, and no composite rental-mode FK.

**It has not been parsed or executed by a PostgreSQL engine in this environment and has not been applied/tested against a Supabase project.** The first run must be a development validation run; fix any engine-specific errors before production.
