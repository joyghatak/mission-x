# Mission X

## Project documentation and implementation status

**Prepared:** 19 December 2026
**Repository baseline:** `379da0d` (`feat: integrate Supabase SSR clients and session proxy`)
**Workspace note:** The search page under `src/app/search/` is present locally but uncommitted at the time of writing.

---

## 1. Executive summary

Mission X is a student-focused accommodation discovery marketplace, initially aimed at students around UEM Kolkata, New Town, and Salt Lake. The product is intended to make it easier to compare PGs, flats, and shared accommodation, including rent, deposits, recurring charges, room arrangements, and availability.

The project has a Next.js and React frontend, a detailed Supabase PostgreSQL Release 1 schema with database-enforced access controls, and a newly added server-side search experience in the current workspace. Development migrations have been applied and reconciled against the development Supabase project according to the repository runbook. Authentication workflows, owner tools, inquiries, and moderation screens are still outstanding in the web application. Release 2 identity and stay verification, reviews, and trust features remain design work.

This document describes repository evidence, not a production-readiness or security certification. The search page is an uncommitted working-tree change, and this documentation does not claim that the application has been built or end-to-end tested.

## 2. Product scope

### Release 1: Core marketplace

- Public discovery of published student accommodation.
- Clearer presentation of rent, deposits, and additional charges.
- Student and owner accounts, owner listing management, and photo upload.
- Student-to-owner inquiries, with controlled disclosure of contact information.
- Administrative listing and photo approval.

### Release 2: Trust and discovery

- Student evidence verification and stay verification.
- Anonymous reviews tied to approved verified stays, with moderation.
- Owner responses, user reports, and administrative audit records.

Payment processing, rent collection, booking, and live chat are outside the current Release 1 scope.

## 3. Work completed so far

### Web application

- Created a Next.js App Router application using TypeScript, React, and Tailwind CSS.
- Built a branded responsive landing page with location choices for UEM Kolkata, New Town, and Salt Lake; accommodation and budget controls; product benefits; and a property-owner call to action.
- Added page metadata and developer attribution.
- Added Supabase browser and server client factories using `@supabase/ssr` and the publishable key configuration.
- Added a request proxy that refreshes Supabase Auth claims and propagates updated cookies and headers.
- Added a server-rendered `/search` page in the current, uncommitted workspace. It reads `public_properties` and `public_listing_units`, filters by location, property/rental type, and monthly per-person budget, and displays estimated costs, deposits, availability, room sharing, and selected property details.
- The landing-page search form remains a prototype and does not submit to `/search` yet. Search can currently be opened directly at `/search`.

### Database and storage

- Authored the Release 1 Group A migration: 12 base tables for institutions, profiles, roles, properties, private property details, listing units, photos, amenities, meal plans, charge items, and contact inquiries.
- Added two public-safe listing views, `public_properties` and `public_listing_units`, configured with `security_invoker = true`.
- Added PostgreSQL row-level security policies, restricted column grants, helper functions, validation triggers, pricing rollups, generated availability, inquiry RPCs, and role/listing submission workflows.
- Separated exact addresses, exact coordinates, private notes, and owner contact details from public listing data.
- Configured a private draft-photo bucket and a public approved-photo bucket. Public photo promotion is reserved for a trusted server or administrator workflow.
- Added two forward security corrections: limit anonymous access to internal listing columns and align inquiry eligibility with public listing visibility.
- The runbook records development reconciliation on 17 December 2026: 23/23 checks passed across expected migration history, tables/RLS, safe views, buckets, selected triggers, column grants, and inquiry RPC configuration. This is a development reconciliation, not an end-to-end test, penetration test, or production certification.

### Product and technical documentation

- Logical ERD for Release 1 and Release 2.
- Release 1 RLS and storage access matrix.
- Core workflow and state transition specifications.
- Release 2 trust-layer logical schema design.
- Development migration and reconciliation runbook.

## 4. Application structure and current behavior

| Area | Current state |
|---|---|
| `/` landing page | Implemented; frontend selection controls and informational content. |
| `/search` | Implemented in the current workspace; server-side Supabase reads and query filters. File is untracked/uncommitted at the documentation baseline. |
| Supabase browser client | Helper exists for browser-side Supabase use. |
| Supabase server client | Helper reads and writes request cookies where supported. |
| Session proxy | Calls `auth.getClaims()` and carries refreshed cookies/headers through the response. |
| Sign-up/sign-in/profile UI | Not implemented. |
| Owner dashboard and listing editor | Not implemented. |
| Inquiry UI and administrator moderation UI | Not implemented. |
| Property detail pages and photo management UI | Not implemented. |

The search page consumes published-safe database views, but actual results depend on valid Supabase environment configuration and published development data. The repository contains a fictional demonstration property and illustrative AI-generated images; they must not be represented as a real inspected or verified accommodation listing.

## 5. Technology and repository map

| Concern | Technology / location |
|---|---|
| Web framework | Next.js 16 App Router (`src/app/`) |
| UI and language | React 19, TypeScript, Tailwind CSS 4 |
| Database and authentication | Supabase PostgreSQL and Supabase Auth |
| SSR integration | `src/lib/supabase/` and `src/proxy.ts` |
| Database schema | `supabase/migrations/` |
| Project guide | `README.md` |
| Product/technical designs | `docs/phase-1-*.md` |
| Environment template | `.env.example` |

The application expects `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Use project-specific values in a local environment file. Never put service-role or secret keys in browser code or version control.

## 6. Release 1 database model

The 12 Group A tables are organized around the following relationships:

- A Supabase Auth user has one profile and may have multiple roles.
- An owner profile may own properties; each property has one private-details record and can have multiple listing units and photos.
- Properties are connected to a controlled amenity catalogue through a join table.
- Listing units own their meal plans, charge items, and student inquiries.
- Inquiry records snapshot the student's display name and only snapshot a phone when contact-sharing consent is given.

Pricing is modeled explicitly. Charges carry mandatory/optional, amount range, basis, recurrence, refundability, and move-in timing. Database functions convert accepted charge bases into listing-unit pricing rollups. Annual charges contribute one-twelfth to the monthly comparison; move-in totals account for due-at-move-in rules. Available inventory is generated from total less occupied inventory.

Important data rules include rental-mode compatibility, meal-plan consistency, fixed-electricity-charge validation, constraints for shared-bed arrangements, and protecting generated rollups from client writes. The database does not detect physical overlap between separate room/bed offers; owner declaration and moderation remain necessary in Release 1.

## 7. Access control and privacy design

- Access is deny-by-default and enforced by PostgreSQL RLS, column grants, trusted functions, and storage policies; the browser is treated as untrusted.
- Anonymous visitors can read published, public-safe listings and approved public media only.
- Exact addresses, exact coordinates, private notes, and listing-specific owner contacts are stored separately from the public listing model.
- Students can read their own profile. Owners receive inquiry contact snapshots only through the inquiry workflow, with the student's consent governing phone disclosure.
- Owners cannot approve their own listings, set moderation fields, change price rollups, or publish draft photos directly.
- `create_contact_inquiry()` checks account state, confirmed phone, student verification status, listing visibility and availability, ownership, and a provisional cap of 10 inquiries per user per India-local calendar day.
- Inquiry creation currently requires a confirmed phone and a trusted `provisional` or `verified` student status. Since self-service student verification is Release 2, Release 1 launch operations need a trusted manual verification step unless that workflow is moved forward.
- Group B proof buckets are design-only and are not created by the Release 1 migration.

## 8. Migration and environment status

The development migration sequence is:

1. `20261215000100_core_marketplace.sql` — initial Group A schema, policies, functions/triggers, safe views, and photo buckets.
2. `20261216065335_revoke_unneeded_anon_listing_columns.sql` — removes unnecessary anonymous reads of internal listing columns.
3. `20261216070407_align_inquiry_visibility_with_public_listings.sql` — aligns inquiry creation with public listing visibility.

The initial migration is not an idempotent patch. Future database changes should use new timestamped forward migrations. PostgreSQL 15 or newer is required for the configured invoker-security views. Keep the `private` schema out of exposed Supabase Data API schemas. The runbook describes applying and reconciling migrations in a separate development project; production is not approved or claimed as ready.

## 9. Work remaining

### Needed to complete Release 1

- Connect the landing-page form to the search route and refine location semantics (UEM Kolkata currently maps to Kolkata city in search; campus-distance filtering is not implemented).
- Add authentication, profile completion, and owner role request screens.
- Build owner property/listing creation, editing, and draft-photo management.
- Build trusted listing approval and photo promotion operations plus administrator moderation screens.
- Build student inquiry flows and owner inquiry views.
- Add property detail pages and complete UI coverage of pricing/charges.
- Decide whether material edits to active listing units require re-review; current Group A edits can take effect immediately.
- Define the temporary trusted Release 1 student verification operation.
- Complete responsive, application-level, security, and deployment review before launch.

### Release 2 design decisions

The Group B schema is design only. Before migration, confirm review eligibility duration and early-exit exceptions, provisional verification expiry, review edit windows, proof retention/deletion periods, and whether edited owner responses return to moderation.

## 10. Local development

Prerequisites: Node.js compatible with the version in `package.json`, npm, and configured Supabase public URL and publishable key.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The repository also defines `npm run lint`, `npx tsc --noEmit`, and `npm run build` as quality checks. These commands were not run to prepare this documentation.

## 11. Change history represented in this document

Recent repository milestones include initial project setup; Phase 1 ERD, RLS, workflow, and migration-runbook documentation; the Release 2 trust-layer design; the Group A database migration; security corrections to listing grants and inquiry visibility; the Mission X landing page; and Supabase SSR client/session integration. The latest committed repository baseline is `379da0d`. The search page is present as an uncommitted workspace addition and is documented as such.

## 12. Source documents

- `README.md` — product summary and developer guide.
- `docs/phase-1-logical-erd.md` — Release 1 and Release 2 entities and relationships.
- `docs/phase-1-rls-matrix.md` — table and storage access boundaries.
- `docs/phase-1-core-workflows.md` — onboarding, listing, inquiry, and trust workflows.
- `docs/phase-1-group-b-design.md` — proposed Release 2 schema.
- `docs/phase-1-migration-runbook.md` — development migration history and reconciliation status.

---

*Prepared from repository files and git history available on 19 December 2026. Status statements should be updated as implementation and validation progress.*
