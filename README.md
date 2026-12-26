# Mission X

**A student-first accommodation discovery marketplace, piloting in Kolkata.**

Mission X helps students discover PG accommodation, student flats and residential mess options. The product is designed around transparent rental terms, controlled contact sharing, student verification and human review of property submissions.

> **Release status:** Controlled preview / pre-launch. The UI and initial workflows are being implemented. The latest database migration still needs to be reviewed and applied to the intended Supabase environment, and real-user end-to-end tests are outstanding. The public site must not be described as a live, fully operational marketplace until these gates pass.

## Product routes

| Route | Purpose |
|---|---|
| / | Public homepage |
| /search | Published, active accommodation only |
| /properties/[id] | Live property details and enquiry form |
| /auth/sign-up, /auth/sign-in | Supabase email account flow |
| /account | Profile and account status |
| /account/phone | Phone OTP verification |
| /account/verification | Private student-status evidence submission |
| /inquiries | Student enquiry history |
| /owner | Owner access request, draft listing creation and photo upload |
| /owner/inquiries | Owner enquiry inbox and status updates |
| /admin/review | Restricted student/property moderation queue |
| /pilot | Separate synthetic sample catalogue; not bookable |
| /pilot/feedback | Authenticated friends-pilot feedback |

## Main workflows in the feature branch

### Student
1. Create an account and confirm email.
2. Complete profile details.
3. Verify a phone number through Supabase Auth SMS.
4. Submit a current institution/student document for private admin review.
5. Search published properties and inspect actual approved listing photos, area, rent basis and available inventory.
6. Contact an owner from a listing. The existing database RPC checks account status, confirmed phone, student verification, listing visibility/availability and the daily enquiry cap.
7. Track or withdraw an eligible enquiry from /inquiries.

### Property owner
1. Create an account and verify the phone.
2. Request owner workspace access.
3. Create a genuine property draft with a private street address and at least one rental option.
4. Upload genuine property photographs to the private draft storage bucket.
5. Submit the listing for moderator review.
6. Read incoming student enquiries and update their status. A student’s phone number is revealed only when that student explicitly consents for the enquiry.

### Administrator
1. A trusted first administrator must be assigned a role through privileged database administration; ordinary users cannot grant themselves admin.
2. Review private student evidence and decide whether to approve/reject student status.
3. Independently verify that an owner is authorised to list the property and that the submitted details/photos are genuine.
4. Approve property photographs into the public image bucket and publish a listing, or reject it.
5. Monitor enquiries and feedback through authorised database tools.

## Database migrations

The branch contains these relevant migrations:
- 20261226000100_pilot_feedback.sql — protected friends-pilot feedback table.
- 20261226000200_public_launch_workflows.sql — private student-verification evidence, owner draft creation, photo moderation and listing publication.

The Group A base marketplace migrations are already part of the earlier development history. Do not rerun old non-idempotent migrations on an environment where they have already been applied. Review the forward migration files and apply each unapplied migration in timestamp order. No claim is made that the newest migration is already applied to the connected hosted database.

The launch migration seeds a small supported-institution directory for the Kolkata pilot. Expand that directory through a reviewed process as Mission X supports more campuses.

## Security principles
- Anonymous discovery uses restricted public-safe views; exact private addresses and owner contact fields are not part of public listing queries.
- Draft property photos and student evidence live in private Supabase Storage buckets.
- Only a moderator-approved property and approved genuine photos should appear on /search.
- Owner role access permits preparation of drafts; it does not itself prove ownership or grant publication permission.
- Student documents are not public. Only authorised reviewers should receive signed, time-limited access.
- Contact phone sharing is optional and explicit for each enquiry.
- Do not place service-role credentials in browser code or ask users to share them in chat.
- Never insert fictional/sample property details into the real marketplace tables.

## Friends pilot vs real marketplace

/pilot uses fictional sample concepts to test layouts and flows. Those sample concepts are not real properties and cannot be booked. The five approved illustrative images under public/pilot/listings/ are not evidence of any actual property. They must remain isolated from the live marketplace data model and the public property-photos bucket.

## Environment and local setup

Requirements: Node.js version supported by the current Next.js package and npm.

    git clone https://github.com/joyghatak/mission-x.git
    cd mission-x
    npm ci

Create .env.local from .env.example and set only the browser-safe Supabase project URL and publishable key. Keep privileged server-side secrets out of browser code and out of Git.

    npm run dev

Open http://localhost:3000.

## Quality checks

    npm run lint
    npx tsc --noEmit
    npm run build

The CI workflow runs these checks on feature-branch commits. Passing CI is not a substitute for live database/RLS testing, Auth-provider configuration, real account testing or end-to-end marketplace tests.

## Pre-public-launch checklist

- [ ] Review and apply the pending Supabase migrations in a separate, backed-up environment.
- [ ] Bootstrap the first administrator with the exact trusted Auth user UUID.
- [ ] Enable Supabase Phone Auth and configure a production SMS provider, sender and rate limits.
- [ ] Confirm Supabase Auth site URL and redirect allow-list for the final domain and all required confirmation links.
- [ ] Verify that the seeded institution choices match the supported local pilot; add missing campuses via reviewed administration.
- [ ] Test sign-up, email confirmation, sign-in/out, phone OTP and session renewal using real test accounts.
- [ ] Test student evidence upload, private access, admin review and profile status updates.
- [ ] Test owner account, owner draft creation, private address, private photo upload, admin image approval and public listing publication.
- [ ] Test student enquiries, daily rate limit, phone-sharing consent, owner inbox, owner status changes and student withdrawal.
- [ ] Test access denial between two unrelated students and two unrelated owners; verify exact addresses, student documents and contact data are not exposed.
- [ ] Complete owner identity/property-authority checks and operational fraud-reporting process.
- [ ] Publish final privacy notice, terms, support contact, retention/deletion policy and incident-response process after legal review.
- [ ] Perform end-to-end, responsive, accessibility, abuse/rate-limit, backup/restore and production smoke tests.
- [ ] Confirm Vercel public access configuration and custom domain only after the release gates above pass.

## Current launch limitation

The branch is a functional implementation candidate, not a verified public service. Vercel currently protects the preview with SSO, the project is not marked live, and the hosted Supabase migrations/provider configuration have not been confirmed for the new workflows. Mission X does not currently process rent, deposit or booking payments and does not guarantee availability. A property enquiry is not a booking.
