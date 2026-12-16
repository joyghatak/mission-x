# Mission X — Group B Logical Schema (Release 2: Trust Layer)

**Status:** Logical design baseline only. Do not include this file in the Release 1 migration.\
**Base dependency:** Group A (`profiles`, `institutions`, `properties`, `listing_units`, `property_private_details`).\
**Base tables:** 8. `public_reviews` is a view, not a ninth table.

## 1. Enumerated states

Use controlled PostgreSQL enums in the Release 2 migration:

- `verification_request_status`: `draft`, `submitted`, `under_review`, `needs_more_info`, `approved`, `rejected`, `expired`.
- `student_evidence_type`: `college_id`, `admission_letter`, `allotment_letter`, `fee_receipt`, `other`.
- `stay_evidence_type`: `rent_receipt`, `upi_transfer`, `rental_agreement`, `other`.
- `review_status`: `pending_review`, `published`, `rejected`, `hidden`.
- `report_target_type`: `property`, `listing_unit`, `review`, `owner_response`, `profile`.
- `report_reason`: `inaccurate_information`, `suspected_fraud`, `harassment`, `privacy`, `inappropriate_content`, `other`.
- `report_status`: `open`, `under_review`, `actioned`, `dismissed`.
- `moderation_action`: `approve`, `reject`, `hide`, `restore`, `suspend`, `warn`, `resolve`, `request_changes`.

All rows use UUID primary keys, `created_at` timestamps, and `updated_at` where records can be edited. Foreign keys to users reference `public.profiles(id)`; property and rental references use Group A IDs.

## 2. The eight tables

### 2.1 `student_verifications`

Purpose: one record per student evidence-submission attempt; separate from occupancy proof.

- `id UUID PRIMARY KEY`
- `student_id UUID NOT NULL REFERENCES profiles(id)`
- `institution_id UUID NOT NULL REFERENCES institutions(id)`
- `evidence_type student_evidence_type NOT NULL`
- `evidence_object_paths TEXT[] NOT NULL` — one or more object paths in the private `student-verification-proofs` bucket; never public URLs.
- `status verification_request_status NOT NULL DEFAULT 'draft'`
- `submitted_at`, `reviewed_at`, `reviewed_by UUID REFERENCES profiles(id)`, `reviewer_note_internal`, `created_at`, `updated_at`

Constraints and indexes:

- Array length between 1 and 5 on submitted requests.
- A partial unique index permits at most one open attempt per student across `submitted`, `under_review`, and `needs_more_info`.
- Only a trusted admin decision function can approve/reject and update `profiles.verification_status`.
- A provisional approval sets a configurable expiry (the initial product proposal was 90 days); verified status has no provisional expiry.
- Student can edit/replace evidence only while `draft` or `needs_more_info`; submitted evidence and reviewer decisions are immutable to the student.

Release 2 adds `profiles.provisional_expires_at TIMESTAMPTZ` (or an equivalent expiry field) and a scheduled/checked expiry transition. The client never writes `verification_status` or its expiry.

### 2.2 `stay_verification_requests`

Purpose: a student's application to prove occupancy at a specific rental offering.

- `id UUID PRIMARY KEY`
- `student_id UUID NOT NULL REFERENCES profiles(id)`
- `listing_unit_id UUID NOT NULL REFERENCES listing_units(id)`
- `claimed_start_date DATE NOT NULL`
- `claimed_end_date DATE` (nullable for an ongoing stay)
- `evidence_type stay_evidence_type NOT NULL`
- `evidence_object_paths TEXT[] NOT NULL` — paths in the private `stay-verification-proofs` bucket.
- `status verification_request_status NOT NULL DEFAULT 'draft'`
- `submitted_at`, `reviewed_at`, `reviewed_by UUID REFERENCES profiles(id)`, `reviewer_note_internal`, `created_at`, `updated_at`

Constraints and indexes:

- `claimed_end_date IS NULL OR claimed_end_date >= claimed_start_date`.
- A partial unique index prevents duplicate open submissions by the same student for the same listing unit.
- Student can edit evidence only while `draft` or `needs_more_info`.
- Owners cannot read the request, evidence, reviewer notes, or student identity through the request table.
- Approval requires evidence review; a submitted claim is not itself a verified stay.

### 2.3 `verified_stays`

Purpose: immutable record created only after an approved stay-verification request.

- `id UUID PRIMARY KEY`
- `stay_verification_request_id UUID NOT NULL UNIQUE REFERENCES stay_verification_requests(id)`
- `student_id UUID NOT NULL REFERENCES profiles(id)`
- `property_id UUID NOT NULL REFERENCES properties(id)` — **direct property relationship**.
- `listing_unit_id UUID NOT NULL REFERENCES listing_units(id)` — exact rental tier/offer experienced.
- `verified_start_date DATE NOT NULL`
- `verified_end_date DATE NOT NULL`
- `early_exit_exception_approved BOOLEAN NOT NULL DEFAULT FALSE`
- `unit_snapshot JSONB NOT NULL` — immutable terms experienced, including property/unit label, rental basis, rent, expected occupants, sleeping arrangement, food/selected meal plan, electricity policy and relevant charge items.
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`

Constraints and triggers:

- `verified_end_date >= verified_start_date`.
- Trigger verifies that the request was approved and that request student/listing unit match the values being copied.
- Trigger verifies `property_id` matches `listing_units.property_id`.
- `unit_snapshot` is created/confirmed during evidence review from the terms supported by the evidence; do **not** blindly copy the current listing row if the owner may have changed it since the historical stay.
- Verified-stay rows and snapshots are immutable to students and owners. Corrections require an auditable admin process.
- The proposed 30-day minimum review eligibility and genuine early-exit exception are still product rules to confirm before this migration is written.

### 2.4 `reviews`

Purpose: one anonymous public review for one approved verified stay.

- `id UUID PRIMARY KEY`
- `verified_stay_id UUID NOT NULL UNIQUE REFERENCES verified_stays(id)` — private linkage; never exposed publicly.
- `property_id UUID NOT NULL REFERENCES properties(id)` — **direct property relationship** for property-page indexes and simpler owner authorization.
- `rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5)`
- `title TEXT`, `body TEXT NOT NULL`
- `status review_status NOT NULL DEFAULT 'pending_review'`
- `created_at`, `updated_at`, `published_at`

Constraints and triggers:

- Unique `verified_stay_id`: one review per verified stay.
- Trigger validates `property_id` matches the linked `verified_stays.property_id` and checks the student is eligible to review.
- No `student_id`, email, phone, or public reviewer profile is stored on the review row. Authorship is reachable only through the private `verified_stay_id` relationship.
- Student create/edit operations go through narrowly scoped RPCs that prove ownership of the verified stay. The edit window is still to be chosen; all edits create a `review_revisions` row.
- Owner and public access is limited to published review content. No owner-facing policy can access the verified-stay linkage or student identity.

### 2.5 `review_revisions`

Purpose: internal audit history of review edits/moderation.

- `id UUID PRIMARY KEY`
- `review_id UUID NOT NULL REFERENCES reviews(id)`
- `editor_user_id UUID REFERENCES profiles(id)`
- `previous_rating SMALLINT`, `previous_title TEXT`, `previous_body TEXT`
- `change_reason TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`

Rows are inserted by a trigger/RPC during edits and moderation. No student, owner, or anonymous read access. Admin read is restricted and audited. No normal update/delete path.

### 2.6 `owner_responses`

Purpose: one public response per review, not an open reply thread.

- `id UUID PRIMARY KEY`
- `review_id UUID NOT NULL UNIQUE REFERENCES reviews(id)`
- `property_id UUID NOT NULL REFERENCES properties(id)`
- `owner_id UUID NOT NULL REFERENCES profiles(id)` — private author linkage, not selected in the public response view.
- `response_text TEXT NOT NULL`
- `status review_status NOT NULL DEFAULT 'pending_review'`
- `created_at`, `updated_at`, `published_at`

Trigger validates `property_id` equals the review's property and the responder owns that property. A partial unique constraint is already achieved by `UNIQUE(review_id)`. Public reads expose approved response text but not `owner_id`. Owner can edit their response; edits should return to moderation or be versioned, based on the final admin workflow.

### 2.7 `reports`

Purpose: private reports against misleading or harmful content.

- `id UUID PRIMARY KEY`
- `reporter_id UUID NOT NULL REFERENCES profiles(id)`
- `target_type report_target_type NOT NULL`
- `target_id UUID NOT NULL` — polymorphic target identifier; a trigger validates that the target exists for the selected type.
- `reason report_reason NOT NULL`
- `details TEXT`
- `status report_status NOT NULL DEFAULT 'open'`
- `created_at`, `updated_at`, `resolved_at`, `resolved_by UUID REFERENCES profiles(id)`

Indexes on `(target_type, target_id)` and `(reporter_id, created_at DESC)`. Reporters can read their own reports; admins can review and resolve. Reported owners/users cannot see who reported them. A report is an allegation, not proof.

### 2.8 `moderation_records`

Purpose: append-only admin audit log for consequential decisions.

- `id UUID PRIMARY KEY`
- `admin_id UUID NOT NULL REFERENCES profiles(id)`
- `target_type TEXT NOT NULL` (allow-listed entity types)
- `target_id UUID NOT NULL`
- `action moderation_action NOT NULL`
- `previous_state JSONB`, `new_state JSONB`, `internal_note TEXT`
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`

Only trusted admin functions insert these rows. Admins can read them; no routine update/delete. The record should not contain copied raw proof files or unnecessary sensitive data.

## 3. `public_reviews` view

`public_reviews` is a view, not a base table. Use `WITH (security_invoker = true)` and expose only:

- `id`, `property_id`, `rating`, `title`, `body`, `created_at`, and a safe publication timestamp/label.

The view excludes `verified_stay_id`, `student_id`, request IDs, proof paths, contact details, exact stay dates, reviewer name and owner-private fields. Base-table column grants must also withhold the private linkage from anon/owners; the view alone is not an anonymity boundary. RLS returns only `status = 'published'` rows to public/owners. Student review editing uses an ownership-checking RPC.

## 4. Release 2 private Storage buckets

Create two **private** buckets:

- `student-verification-proofs`
- `stay-verification-proofs`

Use unguessable object names under a request-specific folder. Suggested paths:

- `{student_id}/{verification_request_id}/{file_uuid}.{pdf|jpg|jpeg|png|webp}`
- `{student_id}/{stay_request_id}/{file_uuid}.{pdf|jpg|jpeg|png|webp}`

Storage RLS must validate the bucket, folder/request ID, and `student_id = auth.uid()`; admins receive read/review access only through an admin check. Students can upload/read/replace while the request is `draft` or `needs_more_info`; after submission, proof objects are locked to the student. Owners never receive access. Serve documents using authenticated downloads or short-lived signed URLs. Define retention/deletion periods for approved and rejected evidence before launch.

## 5. Release 2 relationship summary

```text
profiles ──< student_verifications >── institutions
profiles ──< stay_verification_requests >── listing_units ──> properties
stay_verification_requests ── 0..1 verified_stays
verified_stays ── 0..1 reviews ── 0..1 owner_responses
reviews ──< review_revisions
profiles ──< reports
profiles(admin) ──< moderation_records
```

`verified_stays.property_id` and `reviews.property_id` are both stored directly and validated against their parent rental/review relationship. This is intentional denormalization for indexed property review pages and simpler owner authorization, not a second source of truth.

## 6. Rules intentionally not frozen yet

- Final review-duration threshold (30 days proposed) and genuine early-exit exception criteria.
- Provisional verification expiry policy (90 days was the original proposal).
- Review edit window and retention of revision history.
- Retention/deletion period for proof documents, including rejected requests.
- Whether owner response edits are automatically re-moderated.

These rules must be resolved before the Release 2 migration, but they do not block Release 1.
