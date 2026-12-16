# Mission X — Phase 1 RLS & Storage Access Matrix

**Status:** Proposed implementation baseline for Release 1 and Release 2.\
**Applies to:** Supabase Auth, PostgreSQL RLS, and Supabase Storage.\
**Principle:** Deny by default. The browser is untrusted; ownership, role, consent, and workflow state are checked by PostgreSQL policies or trusted server functions.

## 1. Roles

| Role | Assignment | Scope |
|---|---|---|
| `anon` | No authenticated JWT | Read published public listings and approved public listing media only. |
| `authenticated` + `student` | Added automatically at signup | Read/update own profile; browse listings; create and read own inquiries; later submit verification and eligible reviews. |
| `authenticated` + `owner` | Explicit `request_owner_role()` RPC | Manage own properties and listing units; see inquiries for own listings; cannot self-approve listings or access reviewer identities. |
| `authenticated` + `admin` | Assigned only by an existing admin or trusted database operation | Moderate listings, verification submissions, reports and responses. Admin access is scoped to the operational tables; `profiles` remains self-readable only through the normal API. |
| `service_role` / database owner | Trusted server-side or migration context only | Privileged migrations and controlled operations such as moving approved draft media into the public bucket. Never expose a service/secret key to the browser. |

`user_roles` supports multiple roles per account. A signup receives `student`. A user may request `owner` through the narrowly scoped `request_owner_role()` function; owner role does not bypass listing moderation. No client-facing function can grant `admin`.

## 2. Group A — Release 1 table access

Legend: **R** read, **C** create, **U** update, **D** delete/archive. `Own` means rows tied to the caller. `Published` means an active published listing. Admin write actions should be performed through checked admin server actions or the admin-authenticated database role.

| Table | Anonymous | Student | Owner | Admin | Enforcement notes |
|---|---|---|---|---|---|
| `profiles` | — | R/U own allowed fields | R/U own allowed fields only | No normal table read | RLS is strictly `id = auth.uid()`. Phone and phone-verification fields are populated from Supabase Auth and cannot be edited through the client. Verification status is not student-editable. Release 2 admin review must use a restricted server-side operation for applicant display details; do not broaden general profile SELECT for admins. |
| `user_roles` | — | R own roles | R own roles | R/C/U/D | Role writes are admin-only; `request_owner_role()` is the only self-service path and can add only `owner`. |
| `institutions` | R active | R active | R active | R/C/U/D | Institution catalogue is public; writes are admin-only. |
| `properties` | R published safe columns | R published + own rows, safe columns only | R published + own rows; C own draft; U own content | R/U; approval by status update | Exact address is in `property_private_details`. `owner_id` is not granted to anon or authenticated API clients; ownership checks use caller-scoped private helpers. There is no normal hard-delete privilege for properties. Owner cannot change ownership or moderation fields; submission goes through `submit_property_for_review()`. |
| `property_private_details` | — | R only after an inquiry and only when owner enabled private-details release | R/C/U own properties | R/C/U | Contains exact street address, exact coordinates, private landmark notes, and listing-specific owner contact details. Never exposed through public views; no normal hard-delete privilege. |
| `listing_units` | R active units of published properties | Same | R/C/U own properties | R/U | Active rental-mode alignment is trigger-enforced. Pricing rollups and `available_inventory` are database-managed and protected. Archived units are immutable to owners; no normal hard-delete privilege. |
| `property_photos` | R approved photos of published properties | Same | R/C/U own property metadata | R/U | Owner can create draft metadata only. Bucket/path/status transitions to public/approved are trusted-server/admin operations. |
| `amenities` | R active | R active | R active | R/C/U/D | Controlled catalogue; deletes fail while referenced by property links. |
| `property_amenities` | R for published properties | Same | R/C/D own properties | R/C/D | Junction rows inherit property visibility/ownership; update is implemented by delete + insert. |
| `meal_plans` | R active plans of published units | Same | R/C/U own listing units | R/C/U | One active default plan maximum per listing unit. Food policy is validated at submission; archived plans are immutable and new terms use a new row. |
| `charge_items` | R active charges of published units | Same | R/C/U own listing units | R/C/U | Mandatory/optional, refundable, basis, frequency and move-in timing are explicit. Amount basis is normalized in PostgreSQL before pricing rollups. Archived charge rows are immutable. |
| `contact_inquiries` | — | C through RPC; R own; request withdrawal | R for own listing units; no student profile lookup | R/U status | Client table INSERT is not granted. `create_contact_inquiry()` validates phone verification, student status, active listing and daily cap, then snapshots student name and (only with consent) phone. Owners read snapshots, never `profiles`; the stable `student_id` is not granted to API clients. Admin can update status only. |

### Release 1 student-inquiry eligibility dependency

`profiles.verification_status` defaults to `unverified`. The inquiry RPC currently requires `provisional` or `verified` **and** a phone number confirmed by Supabase Auth. Because the evidence-submission table and self-service student-verification workflow are in Release 2, Release 1 needs a temporary trusted admin process to set `profiles.verification_status` after checking student eligibility outside the app. Do not expose a client update policy for this field. If manual verification is not acceptable for the first launch, the student-verification request workflow must be moved forward into Release 1 before inquiries can go live.

### Actual Group A mutation boundaries

The SQL migration intentionally avoids routine hard deletes for core accommodation and history-bearing records. `properties`, `property_private_details`, `listing_units`, `property_photos`, `meal_plans`, `charge_items`, and `contact_inquiries` have no ordinary client DELETE grant. Admins can archive/suspend or change status where the schema provides that workflow. `institutions`, `amenities`, `property_amenities`, and `user_roles` retain administrative delete capability, subject to foreign-key restrictions and the applicable RLS policy. Contact inquiries have an explicit admin status-update policy; students and listing owners can only take their allowed status transitions.

### Important column-level protections

- `properties` contains only public-safe location fields and approximate coordinates. Exact address, exact coordinates, private landmark notes, and listing-specific owner contact details live in `property_private_details`. Students can read that row only after an inquiry and only when the owner enables `private_details_release_after_inquiry`.
- Adding a new listing unit to an already published property requires the owner to submit the property for re-review first; this temporarily removes the property from public search until the admin republishes it. Public listing-unit reads also hide unapproved shared-bed arrangements. In the current Group A migration, edits to an existing active listing unit (including rent or facilities) take effect immediately; decide before launch whether material edits should instead trigger re-review.
- `profiles` is readable only by the matching user. Owner access to a student’s contact details is through the inquiry snapshot and only when `contact_sharing_consent = true`.
- Anonymous and authenticated access to raw `properties` is column-limited. Authenticated clients do not receive `owner_id`; both roles receive only the fields needed for public cards and owner workspace status. `private.owns_property()` performs the ownership check without exposing owner IDs. `private.has_role(user_id, role)` is not executable by API roles; caller-scoped role helpers are used in policies.
- `listing_units` rollup columns and generated availability are not owner-controlled. The internal shared-bed approval flag is withheld from anonymous listing reads, and property active/suspended status is admin-controlled. PostgreSQL recalculates pricing values after charge or base-rent changes. More than one person per physical bed requires `shared_bed_manual_approved = true` before a listing can be published; this is admin/server controlled and must be clearly disclosed in the listing UI.
- `charge_basis` is converted to the advertised rental basis before rollups: `per_bed` + `per_room` divides by room-sharing size; `per_room` + `per_person` multiplies by expected occupants; `entire_property` + `per_person` multiplies by expected occupants; `entire_property` + `per_room` is rejected. All other accepted matrix combinations apply directly to the advertised unit.
- Annual mandatory charges contribute one-twelfth to the monthly comparison. Their full annual amount contributes to move-in cash only when `due_at_move_in = true`. Monthly charges are included in the first-month move-in amount; one-time charges are included only when due at move-in.
- Admin-only moderation fields cannot be changed by an owner through a direct table update. Historical `listing_units`, `meal_plans`, and `charge_items` rows can be deactivated but not edited by owners afterward; changed terms use new records.

## 3. Group A — public views

`public_properties` and `public_listing_units` are created with `security_invoker = true` (PostgreSQL 15+). They expose only public listing attributes and rely on the caller’s table privileges and underlying RLS policies. Exact addresses, contact fields, owner IDs and draft rows are not in these views. Raw `properties` column grants are also limited, so an authenticated client cannot bypass the view and select `owner_id` directly.

Do not replace these with an ordinary owner-privileged view. If a view is introduced later, review its `security_invoker` setting, underlying column grants and RLS behavior before exposing it through the Supabase API.

## 4. Storage policies

| Bucket | Public? | Upload | Read/download | Delete / move |
|---|---:|---|---|---|
| `draft-property-photos` | No | Authenticated owner of the property; UUID property folder and random UUID filename; image MIME/size restricted | Property owner and admin reviewer only; admin policy is restricted to this bucket; private downloads or short-lived signed URL | Owner may delete their own draft objects; publication/move is controlled by the trusted server/admin flow |
| `property-photos` | Yes | No direct client upload; trusted server copies an approved draft photo after moderation | Anyone with the public asset URL; app lists paths only for approved photos on published properties | Trusted server/admin controls deletion and replacement |
| `student-verification-proofs` (Release 2) | No | The student who owns the verification request | Applicant and restricted admin reviewer only; short-lived signed URLs | Applicant may replace/remove only before submission; after submission, controlled by admin workflow and retention policy |
| `stay-verification-proofs` (Release 2) | No | Student who owns the `stay_verification_requests` row | Applicant and restricted admin reviewer only; short-lived signed URLs | Applicant may replace/remove only before submission; after submission, controlled by admin workflow and retention policy |

**Public bucket warning:** a public bucket serves a file to anyone who has its URL; Storage RLS does not protect downloads from that URL. Public object paths therefore must be random UUID names, contain no personal data, and only be copied into the public bucket after approval. Do not create a broad `SELECT` policy on the public bucket, because that can also enable object listing.

Verification proof buckets remain private. A private object is downloaded with an authorized JWT or a time-limited signed URL. Do not store proof URLs in public tables or expose them in public views. For a draft listing photo, the storage path follows `{property_uuid}/{random_photo_uuid}.{jpg|png|webp}`. Draft-to-public copying is a trusted approval operation; do not move an owner-uploaded draft directly into the public bucket from browser code.

## 5. Group B — Release 2 table access design

| Table / view | Anonymous | Student | Owner | Admin | Enforcement notes |
|---|---|---|---|---|---|
| `student_verifications` | — | C/R own; resubmit only when allowed | — | R/U decision | Evidence path private; status, reviewer and decision timestamps cannot be self-assigned. |
| `stay_verification_requests` | — | C/R own; update or replace evidence only while draft | — | R/U decision | Request records are separate from approved stays. |
| `verified_stays` | — | R own limited fields | R only aggregate/public-safe signals if later needed | R/C/U restricted | Created only after approval. Stores `property_id`, `listing_unit_id`, student ID, verified dates and immutable `unit_snapshot`. |
| `reviews` | R approved public fields only | C/R/U own eligible review | R public review content; no reviewer identity | R/U moderation | A review requires an approved verified stay; unique constraint on `verified_stay_id`. `property_id` is trigger-validated against the stay. Column grants prevent reviewer ID and stay ID disclosure. |
| `public_reviews` view | R | R | R | R | `security_invoker = true`; no `student_id`, `verified_stay_id`, proof path, phone or identity-bearing join. Underlying review column grants must also withhold those columns. |
| `review_revisions` | — | No direct access | No access | Restricted R | Edit audit history is not public or owner-visible. |
| `owner_responses` | R approved responses | R | C/R/U own property responses | R/U moderation | One response per review. Authorization follows `reviews.property_id` → property owner; edits are recorded/moderated according to policy. |
| `reports` | — | C/R own reports | C/R own reports | R/U resolution | Reporter identity is not exposed to the reported owner. Report existence is not proof of a violation. |
| `moderation_records` | — | — | — | R/C | Admin audit trail; owner and student clients have no direct access. |

### Required Release 2 constraints

- `student_verifications` updates `profiles.verification_status` only through a trusted approval function; a client cannot set `provisional` or `verified` itself.
- `verified_stays` has a unique reference to its approved verification request and an immutable rental snapshot.
- `reviews` has `UNIQUE (verified_stay_id)` and a direct `property_id` with a trigger that verifies it matches the associated verified stay.
- `verified_stays` also carries `property_id`, validated against its `listing_unit_id` at creation. The direct property key supports property-page review access and simpler owner authorization.
- `public_reviews` is not sufficient by itself to guarantee anonymity: base-table SELECT grants must exclude identity columns, and RLS must expose only approved review rows.
- The proposed minimum verified-stay duration is 30 days, with a documented review exception for genuine early departure. This threshold remains a product rule that must be confirmed before the Release 2 migration.

## 6. Trusted server operations

The following actions must run in a server-side action/Route Handler or narrowly scoped database function after re-checking the caller’s identity and role. The inquiry cap is initially 10 per India-local calendar day; treat that value as a provisional product setting and revisit it with early usage data:

1. Assign the owner role (`request_owner_role()` is a constrained database RPC).
2. Submit a property for review (`submit_property_for_review()`).
3. Create a contact inquiry (`create_contact_inquiry()`); the database fills the contact snapshot and enforces the per-user daily limit.
4. Approve a listing and copy its approved photos from the private draft bucket into the public bucket.
5. Approve verification requests and create immutable verified-stay records in Release 2.
6. Moderate reviews, owner responses, reports and disputes in Release 2.

Never rely on a hidden UI button or client-supplied `owner_id`, `student_id`, verification status, moderation status, pricing rollup or reviewer identity as proof of authorization.

## 7. Pre-migration verification checklist

- [ ] Run the migration on a new Supabase development project first.
- [ ] Test `anon`, a student, an owner, an admin and service-role behavior independently.
- [ ] Confirm a public API query cannot return exact address, profile phone, owner ID or draft photo path.
- [ ] Confirm an owner cannot set their own property to `published`, approve a photo, or change computed pricing fields.
- [ ] Confirm a student cannot insert an inquiry directly or spoof the contact snapshot.
- [ ] Confirm the daily inquiry limit holds under concurrent requests.
- [ ] Test every rental basis against every charge basis, including range charges and annual charges.
- [ ] Confirm archived units do not block property rental-mode conversion, while incompatible active units do.
- [ ] Confirm a draft photo object is private and a published photo is public only after the trusted approval/copy step.
- [ ] Test all policies using actual JWT roles, not only the SQL Editor owner connection.

This matrix is a design and implementation specification. It is not evidence that policies have been tested against a live Supabase project.
