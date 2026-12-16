# Mission X — Phase 1 Core Workflow Specifications

**Status:** Phase 1 design baseline. Group A workflows are Release 1; stay verification and reviews are Release 2 design only.

These are state specifications, not UI wireframes. The client may display state, but the database and trusted server operations enforce transitions.

## 1. Student onboarding (Release 1 now; self-service evidence flow in Release 2)

### Actors
- Student using Supabase Auth.
- Trusted administrator for the temporary Release 1 verification step.
- Supabase Auth for phone confirmation.

### State sequence

1. **Sign up** — Supabase Auth creates the account. The `auth.users` trigger creates `profiles` and assigns the default `student` role in `user_roles`.
2. **Confirm phone** — the student completes Supabase phone verification. A trusted Auth trigger synchronizes `phone` and `phone_verified_at` into `profiles`; clients cannot write those columns.
3. **Complete profile** — student may update only their own `display_name` and `institution_id`. `verification_status` remains `unverified` until a trusted approval path changes it.
4. **Release 1 eligibility** — because `student_verifications` is a Release 2 table, a trusted administrator manually checks student eligibility outside the application and updates the profile through a privileged operation to `provisional` or `verified`. This is a temporary operational dependency, not a client capability.
5. **Browse** — any visitor can read published listing views. Authentication is required for inquiries.
6. **Contact owner** — `create_contact_inquiry()` requires an authenticated active student, confirmed phone, `provisional` or `verified` student status, a published active unit with availability, and a listing not owned by the caller. It applies the provisional cap of 10 inquiries per India-local calendar day.
7. **Contact snapshot** — the function snapshots the student's display name and snapshots the phone only when the student explicitly opts in to contact sharing. Owners read only inquiry records for their own listing units and do not receive `profiles` read access.

### Release 2 verification extension

1. Student selects an institution and evidence type, uploads evidence to the private `student-verification-proofs` bucket, and creates a `student_verifications` draft.
2. On submit, evidence paths and applicant identity become immutable to the student; status moves `draft → submitted → under_review`.
3. Admin may request more information (`needs_more_info`), reject, or approve. A provisional decision sets a trusted expiry (initial proposal: 90 days); full verification sets `verified`.
4. Only an approved, trusted decision function updates `profiles.verification_status` and any provisional expiry. An expiry check can later return the profile to `unverified` unless renewed.

### Security invariants
- A user cannot change their own role or student verification status through a table update.
- A phone number is treated as verified only when synchronized from Supabase Auth.
- Student profile rows are self-readable; owners receive only consented inquiry snapshots.
- Proof objects are private and never exposed through public views or owner queries.

## 2. Owner listing publication (Release 1)

### Actors
- Property owner with the `owner` role.
- Trusted administrator who approves or rejects publication.
- Trusted server operation that promotes approved photographs.

### State sequence

1. **Request owner role** — authenticated user calls `request_owner_role()`. The function can add only the `owner` role; it cannot grant admin privileges.
2. **Create property draft** — owner creates a `properties` row. Database trigger forces `publication_status = draft`, verifies the owner ID, and prevents client-supplied moderation timestamps/status.
3. **Add private details** — owner creates a `property_private_details` row containing exact address, exact coordinates if available, access notes, and listing-specific contact details. This data is not part of public listing views.
4. **Create rental offerings** — owner creates one or more `listing_units` under the property, respecting the `rental_mode` rules. Each unit carries its rent basis, inventory, occupant assumptions, gender policy, notice/lock-in terms, sleeping arrangement, service/electricity policies and availability.
5. **Configure pricing** — owner adds meal plans and charge items. PostgreSQL validates meal/electricity policy consistency, charge-basis compatibility and recalculates price ranges and move-in totals. Owners cannot write generated availability or cached pricing rollups.
6. **Upload photos** — owner uploads image files to the private `draft-property-photos` bucket and creates draft `property_photos` metadata with a property UUID folder and random UUID filename. Direct uploads to the public bucket are not allowed.
7. **Submit for review** — owner calls `submit_property_for_review(property_id)`. The function checks that the property belongs to the caller and has at least one active listing unit plus its private address. The property moves to `pending_review`; configuration checks run transactionally.
8. **Admin decision** — admin approves or rejects. Approval marks the property `published`; rejected listings remain unavailable publicly and can be corrected/resubmitted.
9. **Photo publication** — only after listing approval does a trusted server/admin operation copy approved draft objects to `property-photos` using random object paths and create/update approved metadata. Public listing queries expose paths only for approved photos on published properties.
10. **Student discovery** — `public_properties` and `public_listing_units` expose safe listing data; exact address and owner contact details remain private unless the owner explicitly enabled their release after an inquiry.

### Change handling in the current Group A DDL

- Adding a new listing unit to an already published property requires submitting the property for re-review; the property is temporarily removed from public search while pending.
- Ordinary edits to an existing active listing unit (for example, rent, notice period or facilities) currently take effect immediately. This is a deliberate implementation boundary to review before launch: a future policy may require material edits to trigger re-review, but the present migration does not silently claim that behavior exists.
- Historical archived listing units, meal plans and charge items are immutable to owners. A changed rental arrangement is created as a new active record; old history remains available for verified-stay snapshots.
- Property rental-mode changes are allowed only after incompatible active listing units are archived. Archived units retain their historical rental basis and do not block the mode switch.

### Security and data invariants
- Owners can manage only their own property and its child rows.
- Owners cannot set publication status, shared-bed manual approval, price rollups, public photo status or another user's owner ID.
- A public photo is public by URL after approval; do not store proof documents or personal details in this bucket.
- Exact addresses, exact coordinates and owner contact details never appear in public listing views.
- One physical inventory pool must not be duplicated across multiple active offers. The database enforces rental-mode compatibility, but does not infer physical overlap between separate sub-unit listings; owner declaration and moderation remain necessary in v1.

## 3. Verified stay and review (Release 2 only)

### Actors
- Student with an eligible account and evidence of occupancy.
- Restricted administrator/reviewer.
- Owner responding to a published review.

### Stay verification state sequence

1. **Submit request** — student chooses a listing unit and claimed stay dates, selects an evidence type, uploads proof into private `stay-verification-proofs`, and creates a `stay_verification_requests` draft.
2. **Submit / review** — request transitions `draft → submitted → under_review`. Student may replace evidence only while draft or `needs_more_info`; after submission, proof and claimed identity are not client-editable.
3. **Admin decision** — admin may request more information, reject, or approve. A submitted claim alone never counts as a verified stay.
4. **Create verified stay** — on approval, a trusted function creates one `verified_stays` row with direct `property_id`, `listing_unit_id`, student identity, verified dates and an immutable `unit_snapshot`. A uniqueness constraint ties one verified stay to one verification request.
5. **Historical snapshot** — snapshot must represent the actual terms supported by the evidence for the historical period, not blindly copy the current listing if it has changed since the stay.

### Review eligibility and publication sequence

1. Student may create one review per approved verified stay using a narrowly scoped RPC that confirms the student owns that stay.
2. The proposed minimum stay duration is 30 days, with an admin-reviewed exception for genuine early exit. This threshold, evidence retention period and review edit window remain product decisions to confirm before Release 2 DDL.
3. New review starts `pending_review`; moderator may publish, reject or hide it. Ratings and body content are subject to the same moderation standards; a negative or minority opinion is not automatically fraudulent.
4. Public and owner-facing reads use `public_reviews`, a `security_invoker` view exposing only approved review content and the direct `property_id`. The view excludes `verified_stay_id`, student identity and evidence paths. Base-table grants and RLS must independently block those fields.
5. Owner may create one response per review. Owner authorization is checked against `reviews.property_id`; `owner_id` remains private. Response edits should be auditable and return to moderation according to the final moderation policy.
6. Student or owner may report content. A report is an allegation, not proof. Admin actions are appended to `moderation_records`.

### Security and data invariants
- Student verification and stay verification are separate review processes.
- Owners never read stay proof, reviewer identity, private notes or review-to-student linkage.
- `verified_stays` and its historical snapshot are immutable to students and owners.
- `reviews.verified_stay_id` is unique and never exposed through the public review API.
- `verified_stays.property_id` and `reviews.property_id` are validated against their listing/stay relationships at creation or update.
- Proof objects are private and served only to the applicant and restricted reviewer using authorized access or short-lived signed URLs.

## 4. Status ownership summary

| State / data | Who may change it | Client direct update? |
|---|---|---:|
| Profile display name / institution | Student themselves | Yes, own allowed columns only |
| Phone and phone confirmation | Supabase Auth synchronization | No |
| Student verification status | Trusted admin decision function | No |
| Owner role request | `request_owner_role()` | RPC only |
| Property draft content | Owning owner | Yes, own allowed fields |
| Property publication status | Admin / trusted submission function | No |
| Listing unit terms | Owning owner while active | Yes, own active rows; no owner edit after archive |
| Pricing and inventory rollups | PostgreSQL generated columns/functions | No |
| Public photo approval/promotion | Admin / trusted server operation | No |
| Stay verification decision | Restricted admin function | No |
| Verified stay and snapshot | Trusted approval function | No |
| Review content | Eligible student through RPC; moderator controls publication status | No direct table write |
| Owner response | Owner of the property through authorized workflow | RPC/server workflow |
| Reports and moderation audit | Reporter creates; admin resolves; audit insertion by trusted operation | Restricted |
