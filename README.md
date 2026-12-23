# Mission X

**A student-focused accommodation discovery marketplace.**

Mission X helps students discover PGs, flats and shared accommodation around colleges and universities. The initial launch focus is UEM Kolkata, New Town and Salt Lake, with a product foundation designed to expand to other student hubs.

> Mission X is under active development. The current website is an initial frontend experience; live search, authentication and owner workflows are not yet connected to the application.

## Product goals

- Help students discover accommodation by campus area, property type and budget.
- Make rent, deposits and recurring or one-time charges easier to understand.
- Give property owners a structured way to publish accommodation listings.
- Build trust through controlled publishing, moderation and (in a later release) verified-stay reviews.

## Current implementation

### Implemented

- Next.js App Router application with TypeScript and Tailwind CSS.
- Initial Mission X landing page with campus-area selection and search-form UI.
- Supabase SSR browser/server client helpers and request-session refresh proxy.
- Supabase PostgreSQL Group A schema for the core marketplace.
- Row Level Security (RLS), database guard functions/triggers and public-safe listing views.
- Private draft and public approved-photo storage buckets.
- Database design, RLS matrix, core workflow and migration runbook documentation.

### Not yet implemented in the Next.js application

- Supabase SSR browser/server client helpers and session-refresh proxy.
- Student sign-up, sign-in and profile flows.
- Live property search, filters and property-detail pages.
- Owner dashboard and listing create/edit/photo-management screens.
- Inquiry screens and admin moderation interface.
- Release 2 student verification, verified stays, anonymous reviews and owner responses.

The homepage search controls are currently a frontend prototype. They do not query the database. Do not treat the demo property or AI-generated demonstration photos as a real or verified accommodation listing.

## Technology

| Area | Technology |
|---|---|
| Web application | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| Authentication (planned app integration) | Supabase Auth |
| File storage | Supabase Storage |
| Database access control | PostgreSQL RLS and narrowly scoped database functions |

The Supabase database migrations and policies are in this repository. SSR client helpers and a session-refresh proxy are present; full student and owner workflows and live database-backed discovery are still being implemented.

## Repository structure

```text
mission-x/
├── docs/
│   ├── phase-1-core-workflows.md
│   ├── phase-1-group-b-design.md
│   ├── phase-1-logical-erd.md
│   ├── phase-1-migration-runbook.md
│   ├── phase-1-rls-matrix.md
│   └── database-testing-and-examples.md
├── src/
│   └── app/
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── supabase/
│   ├── examples/
│   ├── migrations/
│   ├── tests/
│   └── seed.sql
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Getting started

### Prerequisites

- Node.js compatible with the Next.js version declared in `package.json`.
- npm.

### Install dependencies

```bash
git clone https://github.com/joyghatak/mission-x.git
cd mission-x
npm ci
```

### Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

Run these before committing application changes:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run db:test
```

The repository's ESLint configuration excludes the generated local Next.js/editor runtime directory under `.github/modernize/.runtime/`; generated tooling is not part of the application source.

## Database and security

The core marketplace migration creates the Release 1 Group A schema, public-safe views, RLS policies, functions/triggers and the property-photo buckets. Two forward migrations apply security corrections.

Important principles:

- Keep the `private` schema out of Supabase Data API exposed schemas.
- Use the public-safe views for public listing discovery rather than exposing private property details.
- Keep exact addresses, exact coordinates and owner contact details in the restricted private data model.
- Keep draft property photos in the private `draft-property-photos` bucket.
- Only approved photos should be copied to the public `property-photos` bucket through a trusted server/admin workflow.
- Never expose a Supabase service-role key in browser code or commit secrets.
- Apply future database changes as new forward migrations; do not edit an already-applied migration.

See [the migration runbook](docs/phase-1-migration-runbook.md), [the RLS matrix](docs/phase-1-rls-matrix.md), and the [database testing guide](docs/database-testing-and-examples.md) before changing database access rules.

## Product releases

### Release 1 — Core marketplace

- Student discovery and transparent cost presentation.
- Student and owner account flows.
- Owner listing creation and photo upload.
- Student-to-owner inquiries.
- Basic administrative listing approval.
- Responsive testing and deployment.

### Release 2 — Trust and discovery

- Student identity verification.
- Verified-stay workflows.
- Anonymous public reviews and owner responses.
- Reporting, moderation and enhanced discovery.

Payment processing, rent collection, a booking engine and live chat are outside the current Release 1 scope.

## Demo data notice

The development project contains a fictional demonstration property and AI-generated illustrative images. They are for interface and workflow testing only. They must not be represented as an actual inspected, available or verified property.

## Project documentation

- [Logical ERD](docs/phase-1-logical-erd.md)
- [RLS policy matrix](docs/phase-1-rls-matrix.md)
- [Core workflows](docs/phase-1-core-workflows.md)
- [Release 2 design](docs/phase-1-group-b-design.md)
- [Migration runbook and validation status](docs/phase-1-migration-runbook.md)
- [Database testing and SQL examples](docs/database-testing-and-examples.md)

## Maintainer

**Joy Ghatak** — project developer.

- GitHub: [@joyghatak](https://github.com/joyghatak)

---

Mission X is being built iteratively. Features described as planned are not available until implemented and tested.
