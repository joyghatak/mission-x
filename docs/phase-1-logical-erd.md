# Mission X — Phase 1 Logical ERD

**Baseline:** Approved logical design incorporating the five PostgreSQL corrections.\
**Release 1:** Group A, 12 base tables.\
**Release 2:** Group B, 8 base tables plus `public_reviews` view.\
**Not a deployment claim:** this is a design artifact; see the migration runbook for validation status.

## 1. Group A — Release 1 tables

| Table | Primary key | Core relationships / purpose |
|---|---|---|
| `institutions` | `id` | Campus catalogue; referenced by `profiles.institution_id`. |
| `profiles` | `id` (= `auth.users.id`) | Application profile, phone sync, institution, student verification status. |
| `user_roles` | (`user_id`, `role`) | One user may hold student, owner and/or admin roles. |
| `properties` | `id` | Physical property; owned by `profiles`; has property type, rental mode and public-safe location. |
| `property_private_details` | `property_id` | One-to-one exact address, exact coordinates, private notes and owner contact details. |
| `listing_units` | `id` | Rental offering under a property; inventory, rent basis, service policy, gender policy and price rollups. |
| `property_photos` | `id` | Photo metadata for one property; draft in private bucket, approved copy in public bucket. |
| `amenities` | `id` | Controlled amenity catalogue. |
| `property_amenities` | (`property_id`, `amenity_id`) | Property/amenity many-to-many link. |
| `meal_plans` | `id` | Optional selectable meal tiers belonging to a listing unit; no additional inventory. |
| `charge_items` | `id` | Mandatory/optional and fixed/range/variable charges belonging to a listing unit. |
| `contact_inquiries` | `id` | Student inquiry for a listing unit; snapshots name and consented phone. |

## 2. Group A relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1"
  PROFILES ||--o{ USER_ROLES : "has roles"
  INSTITUTIONS o|--o{ PROFILES : "institution"
  PROFILES ||--o{ PROPERTIES : "owns"
  PROPERTIES ||--|| PROPERTY_PRIVATE_DETAILS : "private details"
  PROPERTIES ||--o{ LISTING_UNITS : "offers"
  PROPERTIES ||--o{ PROPERTY_PHOTOS : "photos"
  PROPERTIES ||--o{ PROPERTY_AMENITIES : "amenities"
  AMENITIES ||--o{ PROPERTY_AMENITIES : "catalogue"
  LISTING_UNITS ||--o{ MEAL_PLANS : "meal tiers"
  LISTING_UNITS ||--o{ CHARGE_ITEMS : "charges"
  PROFILES ||--o{ CONTACT_INQUIRIES : "student"
  LISTING_UNITS ||--o{ CONTACT_INQUIRIES : "inquiry target"
```

## 3. Group B — Release 2 tables

| Table | Primary key | Core relationships / purpose |
|---|---|---|
| `student_verifications` | `id` | Student evidence submissions; references student and institution. |
| `stay_verification_requests` | `id` | Student claim/evidence for one listing unit. |
| `verified_stays` | `id` | One approved record per request; direct `property_id` and `listing_unit_id`; immutable `unit_snapshot`. |
| `reviews` | `id` | One per verified stay; direct `property_id`; private `verified_stay_id` linkage. |
| `review_revisions` | `id` | Restricted append-only edit/moderation history for reviews. |
| `owner_responses` | `id` | At most one response per review; direct property relationship and private owner link. |
| `reports` | `id` | Private report against an allow-listed target type/ID. |
| `moderation_records` | `id` | Append-only administrative decision/audit record. |

`public_reviews` is a view, not a base table. It exposes approved review content and safe public fields only; it must not reveal `verified_stay_id`, `student_id`, reviewer contact details or proof paths. `security_invoker = true` and base-table grants/RLS are required together.

## 4. Group B relationship diagram

```mermaid
erDiagram
  PROFILES ||--o{ STUDENT_VERIFICATIONS : "submits"
  INSTITUTIONS ||--o{ STUDENT_VERIFICATIONS : "institution"
  PROFILES ||--o{ STAY_VERIFICATION_REQUESTS : "submits"
  LISTING_UNITS ||--o{ STAY_VERIFICATION_REQUESTS : "concerns"
  STAY_VERIFICATION_REQUESTS ||--o| VERIFIED_STAYS : "approved as"
  PROFILES ||--o{ VERIFIED_STAYS : "student stay"
  PROPERTIES ||--o{ VERIFIED_STAYS : "property"
  LISTING_UNITS ||--o{ VERIFIED_STAYS : "unit"
  VERIFIED_STAYS ||--o| REVIEWS : "one review"
  PROPERTIES ||--o{ REVIEWS : "review index"
  REVIEWS ||--o{ REVIEW_REVISIONS : "history"
  REVIEWS ||--o| OWNER_RESPONSES : "one response"
  PROPERTIES ||--o{ OWNER_RESPONSES : "response property"
  PROFILES ||--o{ REPORTS : "reports"
  REPORTS ||--o{ MODERATION_RECORDS : "moderated by"
```

## 5. Critical keys, rules and invariants

- Every `profiles.id` references `auth.users.id`; roles use `(user_id, role)` as a composite primary key.
- `property_private_details.property_id` is both its primary key and a foreign key to `properties.id` (one-to-one).
- `listing_units.property_id` uses a simple FK. Active-only rental-mode compatibility is checked by a trigger that locks the parent property row; archived units retain their historic `rental_basis` and do not block later mode conversion.
- Entire-property mode permits one active `entire_property` listing unit with inventory 1. Sub-unit mode permits active `per_bed` or `per_room` offers. The database cannot detect physically overlapping rooms/beds when no individual inventory records exist; owners and moderation must check this in v1.
- `available_inventory` is generated as `total_inventory - occupied_inventory`. Pricing rollups are updated by PostgreSQL functions/triggers, not by browser code.
- Per-bed listings assume one occupant per inventory item. `expected_occupants` on a per-bed offer is therefore 1; room-sharing size describes the physical room, not the number sharing a bed.
- `shared_double_bed` must explicitly set `people_per_bed = 2`; publication requires trusted manual approval. Other furnished sleeping arrangements cannot claim more than one person per bed.
- One active default meal plan maximum per unit. `student_arranged` has no active meal plan. Included food has an active default plan with zero incremental cost.
- `charge_basis` conversion is explicit: per-bed/per-room divides by `room_sharing_size`; per-room/per-person multiplies by `expected_occupants`; entire-property/per-room is rejected; accepted remaining combinations apply directly to the advertised unit.
- Annual charges contribute one-twelfth to the monthly comparison. They contribute their full amount to move-in cash only when `due_at_move_in = true`. Monthly recurring charges are included in first-month move-in cash; one-time charges count only when due at move-in.
- Public listing data uses safe views. Exact addresses and owner contacts are separated. Profiles are self-readable; owner sees only consented inquiry contact snapshots.
- Public listing photos are approved before copying into a public bucket with random UUID object names. Student and stay proofs use private buckets in Release 2.
- `verified_stays.property_id` and `reviews.property_id` are direct indexed relationships, checked against the associated listing unit/stay by trusted triggers.
- Reviews are unique per verified stay. The public view strips identity-bearing keys, and the base table must deny reviewer-linkage columns to owner/anonymous API roles.

## 6. DDL source of truth

The Group A DDL is `supabase/migrations/20261215000100_core_marketplace.sql`. Group B definitions are documented in `phase-1-group-b-design.md` and will be implemented in a later migration. Do not copy the Group B tables into the first Release 1 migration.
