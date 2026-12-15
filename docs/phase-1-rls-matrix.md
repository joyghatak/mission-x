# Mission X — Phase 1 RLS & Storage Matrix

**Principle:** deny by default. The browser is untrusted. Role, ownership, consent and workflow state are checked in PostgreSQL RLS or trusted server functions.

## Roles

- `anon`: read published public listing views and approved public listing media.
- `student`: self-profile access, browse, create/read own inquiries; later submit verification and eligible reviews.
- `owner`: request the owner role through a constrained RPC; manage own property/listing content; see inquiries for own units; cannot approve listings or see reviewer identities.
- `admin`: assigned only through a trusted path; moderate listings and (Release 2) proofs/reviews/reports. Normal API profile SELECT remains self-only.
- `service_role` / database owner: trusted server/migration operations only; never expose service keys to the browser.

## Group A table access (Release 1)

| Table | Anonymous | Student | Owner | Admin | Boundary |
|---|---|---|---|---|---|
| `profiles` | — | Read/update own allowed fields | Own profile only | No normal table read | Phone synced from Supabase Auth; verification status never client-editable. |
| `user_roles` | — | Read own | Read own | Manage | RLS admin-only writes; `request_owner_role()` may add owner only. |
| `institutions` | Read active | Read active | Read active | Manage | Public catalogue. |
| `properties` | Published safe columns | Published + own rows, granted columns only | Own content | Review/update | `owner_id` not granted to API roles; exact address separated. |
| `property_private_details` | — | After own inquiry, only if owner enables release | Own property | Restricted read/manage | Exact address/coordinates, notes and owner contact fields. |
| `listing_units` | Active published offers | Same | Own units | Review/manage | Generated availability and pricing rollups protected. |
| `property_photos` | Approved/published metadata | Same | Own draft metadata | Review/manage | Owner cannot approve or promote images. |
| `amenities` | Read active | Read active | Read active | Manage | Catalogue writes restricted. |
| `property_amenities` | Published properties | Same | Own property | Manage | Junction follows property ownership. |
| `meal_plans` | Active published plans | Same | Own units | Manage | One active default; policy validated. |
| `charge_items` | Active published charges | Same | Own units | Manage | Explicit basis/frequency/refund/move-in terms. |
| `contact_inquiries` | — | Create through RPC/read own/withdraw | Read own listing inquiries/update allowed status | Read/manage status | No direct client INSERT; phone snapshot only with consent. |

### Important Release 1 dependency

The inquiry RPC requires confirmed phone and `profiles.verification_status` of `provisional` or `verified`. The self-service `student_verifications` table is Release 2, so Release 1 needs a trusted manual admin check/provisioning process. Never let the client set this field. If manual verification is unacceptable, move student verification into Release 1.

### Column-level privacy

- Exact address, exact coordinates, access notes and owner contact data live in `property_private_details`, not the public property row.
- `profiles` is self-readable only. Owners see student name and consented phone only from their own inquiry snapshots.
- `properties.owner_id` is not selected by anon/authenticated APIs. Ownership checks use caller-scoped private helpers.
- The generic `private.has_role(user_id, role)` helper is not executable by API users; only caller-scoped helper functions are granted.
- Public views use `security_invoker = true` (PostgreSQL 15+), with restricted base-column grants and RLS. A view is not a substitute for base-table protection.
- Current migration behavior: adding a unit to a published property requires re-review; editing an existing active unit currently takes effect immediately. Decide before launch whether material edits should require re-review.

## Storage rules

| Bucket | Public? | Upload/read/delete |
|---|---:|---|
| `draft-property-photos` | No | Owner uploads/reads/deletes only within own property UUID folder; admin reviewer reads. Draft objects use random UUID filenames. |
| `property-photos` | Yes | No direct browser uploads. Trusted server/admin copies approved images here. Public URL permits download; use only approved, non-sensitive images. |
| `student-verification-proofs` (R2) | No | Applicant and restricted admin reviewer only; authenticated access or short-lived signed URLs. |
| `stay-verification-proofs` (R2) | No | Applicant and restricted admin reviewer only; authenticated access or short-lived signed URLs. |

A public bucket bypasses Storage RLS for downloads. Random UUID names reduce guessability but do not make files private. Never place verification documents, phone numbers, or personal data in public media.

## Group B — Release 2 table access design

| Table/view | Anonymous | Student | Owner | Admin |
|---|---|---|---|---|
| `student_verifications` | — | Create/read own; edit only draft/needs-info | — | Review/decide |
| `stay_verification_requests` | — | Create/read own; edit only before submission or needs-info | — | Review/decide |
| `verified_stays` | — | Read own limited fields | No identity/proof access | Restricted read/create |
| `reviews` | Published content only | Create/read/edit own eligible review via RPC | Published content only, no linkage | Moderate |
| `public_reviews` | Published content | Published content | Published content | Published content |
| `review_revisions` | — | — | — | Restricted audit read |
| `owner_responses` | Published response | Read published | Create/read/edit own property's response | Moderate |
| `reports` | — | Create/read own | Create/read own | Review/resolve |
| `moderation_records` | — | — | — | Restricted audit read/insert |

Group B must enforce `UNIQUE(verified_stay_id)` on reviews and one owner response per review. Direct `property_id` on verified stays and reviews is trigger-validated. The public review view excludes all reviewer identity and proof references; base-table grants/RLS must independently protect those columns. Admin review of applicant profile details must use a restricted server-side operation rather than broad profile SELECT.

## Trusted operations

Role assignment, property submission, inquiry creation, photo promotion, verification approvals, review moderation and report resolution must use narrow server-side functions/actions that verify the caller and workflow state. Never trust a UI-only button restriction or client-supplied owner/student IDs, verification states, moderation states, rollups or reviewer identity.

## Validation checklist

- Test anon, student, owner, admin and service-role access with real JWTs.
- Verify exact addresses, phone numbers, owner IDs, proof paths and reviewer linkage cannot be queried by unauthorized roles.
- Verify direct client inquiry insertion, owner self-approval, direct photo promotion and rollup spoofing fail.
- Verify inquiry cap under concurrent requests.
- Exercise the full rental-basis × charge-basis matrix, annual fees, due-at-move-in handling and unknown charges.
- Verify archived listing units do not block rental-mode switches, while incompatible active units do.
- Verify draft photos are private and published photos are public only after the trusted promotion step.

This is an access-control design specification, not evidence of live-project policy testing.
