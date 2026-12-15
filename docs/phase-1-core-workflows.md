# Mission X — Phase 1 Core Workflow Specifications

**Release 1:** Student onboarding, owner listing publication and inquiries.  
**Release 2 design only:** Student evidence verification, verified stays and reviews.

These are state specifications. The database and trusted server operations enforce transitions; UI state is never authorization.

## 1. Student onboarding

1. Supabase Auth signup creates an `auth.users` row. The Auth trigger creates a `profiles` row and default `student` role in `user_roles`.
2. Student confirms their phone through Supabase Auth. A trusted trigger synchronizes phone and confirmation timestamp to `profiles`; the client cannot edit those fields.
3. Student may update only their own display name and institution. Verification status begins as `unverified`.
4. **Release 1 temporary process:** a trusted admin checks student eligibility outside the app and sets `provisional` or `verified` through a privileged operation. The client cannot self-assign a status.
5. Anyone can browse published listing views. An inquiry requires an authenticated active student, confirmed phone and at least provisional verification.
6. Student calls `create_contact_inquiry()`. It checks role, account status, phone confirmation, verification status, listing publication/availability, non-ownership and the provisional 10-inquiries-per-India-local-day cap.
7. The database snapshots the student's display name and snapshots the phone only if contact-sharing consent is true. Owners read only inquiries for their own listing units and never receive profile SELECT access.

### Release 2 student evidence extension

- Student creates a draft `student_verifications` row and uploads proof to private `student-verification-proofs`.
- Submit transitions `draft → submitted → under_review`; applicant cannot replace evidence after submission except through a controlled `needs_more_info` step.
- Admin may request more info, reject, or approve. A provisional approval may expire (90 days is an initial proposal, not final policy).
- Only a trusted decision operation updates `profiles.verification_status` and expiry.

## 2. Owner listing publication

1. Authenticated user requests the owner role through `request_owner_role()`; it can add only `owner`, never admin.
2. Owner creates a property draft. Database forces draft status and validates owner identity.
3. Owner creates `property_private_details` with exact address/coordinates, access notes and owner contact details. These never appear in public views.
4. Owner creates listing units and configures rent basis, inventory, expected occupants, gender policy, notice period, lock-in, service policies, electricity and sleeping arrangement.
5. Owner adds meal plans and charge items. PostgreSQL validates policy alignment, charge-basis conversion and pricing rollups.
6. Owner uploads images to private `draft-property-photos` using `{property_uuid}/{random_photo_uuid}.{ext}`; no direct public-bucket upload is allowed.
7. Owner submits via `submit_property_for_review(property_id)`. It checks ownership, at least one active listing unit and private address, and moves the property to `pending_review`.
8. Admin approves or rejects. Only published rows appear in public discovery.
9. Trusted server/admin operation promotes approved images into public `property-photos`. Public bucket downloads are public by URL; use only approved non-sensitive images.
10. Students browse public-safe views. Exact address/owner contacts can be released after an inquiry only if the owner enabled that policy.

**Current migration behavior to note:** adding a unit to a published property requires re-review; existing active unit field edits (including rent) currently apply immediately. Decide before launch whether material changes should trigger re-review. Archived units, meal plans and charges are immutable to owners; changed terms use new rows. Active-only rental mode alignment is enforced; archived records do not block mode conversion.

## 3. Verified stay and review (Release 2 only)

1. Student creates a `stay_verification_requests` draft for a listing unit, claimed dates and evidence type, then uploads evidence to private `stay-verification-proofs`.
2. Submission transitions `draft → submitted → under_review`. Student may edit/replace evidence only while draft or needs-more-info.
3. Admin requests more information, rejects, or approves. A claim alone is not a verified stay.
4. Approval creates one immutable `verified_stays` row with validated direct `property_id`, `listing_unit_id`, verified dates and a historical `unit_snapshot`. The snapshot must reflect supported historical terms, not blindly copy a current listing that may have changed.
5. Student creates one review per verified stay through an ownership-checking RPC. Proposed eligibility is 30 days with an admin-reviewed genuine early-exit exception; this threshold, review edit window and proof retention period must be confirmed before the Release 2 migration.
6. Review enters `pending_review`; moderator can publish, reject or hide. Negative or minority opinions are not automatically fraudulent.
7. Public and owner reads use `public_reviews`, which excludes reviewer identity and `verified_stay_id`. Base-table grants and RLS also protect those fields.
8. Owner may create one response per review after property ownership is verified. Responses are moderated/audited according to the final policy.
9. Reports are private allegations, not proof. Admin actions append to `moderation_records`.

## State ownership

| Data/state | Authorized writer |
|---|---|
| Profile display name/institution | Student, own allowed columns |
| Phone/phone confirmation | Supabase Auth synchronization |
| Student verification status | Trusted admin decision operation |
| Owner role | `request_owner_role()` only for self-service |
| Property draft content | Owner of the property |
| Publication status and photo promotion | Admin/trusted server operation |
| Active listing terms | Owner of the property; archived terms immutable |
| Generated availability and price rollups | PostgreSQL |
| Stay verification and verified stay | Restricted admin/trusted operation |
| Review content | Eligible student via RPC; moderator owns publication state |
| Owner response | Verified owner of the property's listing |
| Reports/moderation log | Reporter submits; admin resolves; audit log is append-only |
