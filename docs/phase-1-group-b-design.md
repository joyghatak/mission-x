# Mission X — Group B Logical Schema (Release 2 Trust Layer)

**Design only. Do not include these tables in the Release 1 migration.** Base dependencies are Group A profiles, institutions, properties and listing units. Eight base tables plus a `public_reviews` view.

## Enumerated states

- Verification request: `draft`, `submitted`, `under_review`, `needs_more_info`, `approved`, `rejected`, `expired`.
- Student evidence: `college_id`, `admission_letter`, `allotment_letter`, `fee_receipt`, `other`.
- Stay evidence: `rent_receipt`, `upi_transfer`, `rental_agreement`, `other`.
- Review: `pending_review`, `published`, `rejected`, `hidden`.
- Report target: `property`, `listing_unit`, `review`, `owner_response`, `profile`.
- Report reason: `inaccurate_information`, `suspected_fraud`, `harassment`, `privacy`, `inappropriate_content`, `other`.
- Report state: `open`, `under_review`, `actioned`, `dismissed`.

## Eight tables

1. **`student_verifications`** — `id`, `student_id → profiles`, `institution_id → institutions`, evidence type, private object paths, status, submission/review timestamps, reviewer and internal note. One active request per student at a time. Trusted approval updates `profiles.verification_status`; proposed provisional expiry is 90 days and must be configured.
2. **`stay_verification_requests`** — `id`, student, listing unit, claimed dates, evidence type/private paths, status, timestamps and restricted reviewer decision. Submission is not proof of occupancy.
3. **`verified_stays`** — `id`, unique request ID, student, direct `property_id`, direct `listing_unit_id`, verified dates, early-exit exception and immutable `unit_snapshot JSONB`. Created only by approval operation.
4. **`reviews`** — `id`, unique `verified_stay_id`, direct validated `property_id`, rating 1–5, title/body, status and timestamps. No public reviewer ID/contact field.
5. **`review_revisions`** — `id`, review ID, editor, previous rating/title/body, reason and creation time. Append-only, restricted.
6. **`owner_responses`** — `id`, unique review ID, property ID, private owner ID, response text, status and timestamps.
7. **`reports`** — `id`, reporter, allow-listed target type plus target ID, reason/details, status and resolution. Target existence must be validated.
8. **`moderation_records`** — `id`, admin, allow-listed target type/ID, action, previous/new state, internal note and timestamp. Append-only.

## Anonymity boundary

`public_reviews` is a view, not a ninth table. Use `security_invoker = true` and expose only review ID, property ID, rating, title/body, creation time and safe publication information. Exclude `verified_stay_id`, student/request IDs, proof paths, exact dates and reviewer contact/identity. Base-table column grants and RLS must independently prevent owners/anon from reading the private linkage. Review creation/edit must use an RPC validating that the caller owns the verified stay. One review per stay and one owner response per review.

## Private evidence storage

Create private buckets `student-verification-proofs` and `stay-verification-proofs`. Use request-scoped UUID paths; verify bucket, folder, request ownership and request state in Storage RLS. Applicant and restricted admin reviewer only; serve via authorized download or short-lived signed URLs. Owners never access evidence. Define approved/rejected proof retention before launch.

## Decisions still open

- Final minimum stay threshold (30 days proposed) and early-exit exception criteria.
- Provisional expiry (90 days proposed).
- Review edit window and revision retention.
- Proof retention/deletion for approved and rejected requests.
- Whether owner response edits return to moderation.

These are Release 2 decisions and do not block the Group A migration.
