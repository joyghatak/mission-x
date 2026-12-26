# Mission X

**A student-first accommodation discovery marketplace, piloting in Kolkata.**

Mission X helps students explore PG accommodation, student flats and residential mess options. The friends-first pilot is intended to validate navigation, search, property-detail comprehension, student sign-up and general usability before real property-owner onboarding begins.

> The project is in a controlled prototype/pilot stage. Only listings actually published through the production database workflow may appear in live search. The separate friends pilot catalogue is synthetic and cannot be booked.

## Current implementation

### Implemented in the application

- Responsive Mission X homepage and navigation.
- Public accommodation search backed by the Supabase public-safe views.
- Property-detail pages backed by published database records and approved property photographs.
- Supabase Auth student sign-up, sign-in, email confirmation and sign-out.
- Protected student account page with profile read/update through the signed-in user's Supabase session.
- A separate /pilot catalogue with nine fictional sample accommodation concepts and filtering.
- Separate sample detail pages with explicit non-bookable labels and no inquiry/payment controls.
- Authenticated pilot feedback form and a forward database migration for feedback storage.
- GitHub quality-check workflow for lint, TypeScript and production build.

### Not yet implemented or not yet ready for public claims

- Real owner account onboarding, owner dashboard and owner listing create/edit workflows.
- Owner photo upload and moderation screens.
- Student-to-owner inquiry UI.
- Admin moderation interface.
- The complete 54-image Gemini pilot pack. Five reviewed Greenline images are committed; 49 image slots remain pending, and 31 unclassified candidates remain quarantined.
- Production deployment and a full end-to-end test with the live Supabase project.

Do not create fictional Supabase owner accounts or copy the sample listings into public marketplace tables. Real owners must register through an approved onboarding process and submit genuine property information.

## The two listing environments

### Live marketplace — /search

The public search and property detail pages read the public-safe Supabase views and approved property-photo records. Exact street addresses and private owner contact data are not queried for public discovery. A property appears as a live listing only after it passes the existing publishing and visibility rules.

### Friends-first sample catalogue — /pilot

This isolated route contains nine synthetic examples across New Town, Salt Lake, Rajarhat, Kestopur, Baguiati and Bidhannagar. Property names, hosts, rent amounts, amenities and availability values are invented solely to test the user interface. Locality labels are area inspiration only; they do not identify a real address or actual vacancy.

Each sample page is labelled as illustrative and not bookable. The sample records are not stored in public.properties, and sample image assets must remain under public/pilot/listings/. Do not upload AI-generated sample artwork to the real property-photos Supabase bucket.

### Pilot feedback — /pilot/feedback

Signed-in testers can rate the experience and submit structured feedback. The table is protected by Row Level Security; users can insert their own feedback and read only their own records, while authorised administrators can review pilot responses. The migration must be applied to the connected Supabase database before this form can persist feedback.

## Gemini image pack

The planned pilot pack is 54 separate images: nine fictional accommodation concepts multiplied by six views per concept. The full master prompt, per-image prompt template, visual directions, lighting times, filenames and quality-control requirements are in:

- docs/GEMINI_PILOT_IMAGE_BRIEF.md

The image pack has not yet been generated or committed. When generated, arrange it under public/pilot/listings/ using the names from the brief. These images are explicitly synthetic illustrations, not real property evidence.

## Technology

| Area | Technology |
|---|---|
| Web application | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth with SSR helpers |
| File storage | Supabase Storage |
| Access control | PostgreSQL Row Level Security and narrowly scoped database functions |
| Source control | GitHub feature branches and pull requests |

## Getting started

### Prerequisites

- Node.js compatible with the version declared by the Next.js project.
- npm.

### Install dependencies

```bash
git clone https://github.com/joyghatak/mission-x.git
cd mission-x
npm ci
```

### Configure environment

Copy .env.example to .env.local and set the Supabase project URL and publishable key for the intended environment. Never add a Supabase service-role key to browser code or commit secrets.

### Start the development server

```bash
npm run dev
```

Open http://localhost:3000.

Useful routes:

- / — public homepage
- /search — live database-backed listings
- /auth/sign-up — student registration
- /auth/sign-in — student sign-in
- /account — protected student account
- /pilot — fictional sample catalogue for friends
- /pilot/feedback — authenticated pilot feedback

## Quality checks

Run these after pulling the latest feature branch and before committing changes:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Database tests require a running and configured Supabase local environment:

```bash
npm run db:start
npm run db:reset:local
npm run db:test
npm run db:stop
```

The pilot feedback migration is located at supabase/migrations/20261226000100_pilot_feedback.sql. Review it and apply it to the intended Supabase environment before asking friends to submit feedback. Do not assume the migration has been applied just because the Next.js build succeeds.

## Database and privacy principles

- Use public-safe views for anonymous listing discovery.
- Keep exact addresses, exact coordinates and owner contact details in the restricted private data model.
- Keep draft property photos in the private draft-property-photos bucket.
- Only approved genuine listing photographs should be copied to the public property-photos bucket through a trusted approval workflow.
- Do not expose Supabase service-role credentials in browser code.
- Use new forward migrations for database changes; do not rewrite migrations that have already been applied.
- Do not treat synthetic pilot content or AI-generated imagery as verified property information.

## Development stages

### Stage 1 — Friends-first student pilot

- Validate homepage, navigation, search and property-detail experience.
- Generate and add the synthetic 54-image pack to the isolated pilot catalogue.
- Test sign-up, sign-in, account and feedback with a small group of friends.
- Collect usability feedback and fix the highest-impact problems.

### Stage 2 — Genuine owner onboarding

- Design and test owner identity/permission checks.
- Invite actual PG, flat and mess owners.
- Add genuine property creation, listing units, real prices, availability and photo submission.
- Review owner submissions and approve photographs before publication.

### Stage 3 — Marketplace workflows

- Implement eligible student-to-owner inquiries through the existing guarded database RPC.
- Complete admin moderation, owner response and operational tooling.
- Add production monitoring, backups, privacy/legal review and release checks.

Booking payments, rent collection and live chat are not part of this initial friends-first pilot.

## GitHub workflow

Work is happening on feature branches. The current redesign/pilot work is on feat/mission-x-visual-redesign and is submitted as a draft pull request against feat/database-test-lab. Do not merge it into main or deploy it until local checks, pilot feedback, database migration review and release approval are complete.

---

Mission X is being developed iteratively. Features described as pending are not available until implemented and tested.
