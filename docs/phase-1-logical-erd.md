# Mission X — Phase 1 Logical ERD

**Approved logical baseline.** Release 1 Group A contains 12 tables. Release 2 Group B contains 8 tables plus a `public_reviews` view. Group B is design-only and is not part of the first migration.

## Group A — Release 1 (12 tables)

| Table | Key / purpose |
|---|---|
| `institutions` | Campus catalogue; referenced by profiles. |
| `profiles` | One-to-one with `auth.users`; name, phone sync, institution and verification status. |
| `user_roles` | Composite key `(user_id, role)`; multi-role accounts. |
| `properties` | Physical building/property; owner, type, rental mode and public-safe location. |
| `property_private_details` | One-to-one by `property_id`; exact address/coordinates, private notes and owner contact. |
| `listing_units` | Rental offer under a property; rent basis, inventory, policies, gender rules and rollups. |
| `property_photos` | Property photo metadata; draft private storage, approved public copy. |
| `amenities` | Controlled amenity catalogue. |
| `property_amenities` | Property/amenity junction. |
| `meal_plans` | Multiple meal tiers per listing unit, sharing one inventory pool. |
| `charge_items` | Fixed/range/variable charges per listing unit. |
| `contact_inquiries` | Student inquiry to a listing unit; contact snapshot and consent. |

## Group A relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1"
  PROFILES ||--o{ USER_ROLES : "roles"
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

## Group B — Release 2 (8 tables)

| Table | Purpose |
|---|---|
| `student_verifications` | Institution/student evidence submissions. |
| `stay_verification_requests` | Evidence applications for a particular listing unit. |
| `verified_stays` | Approved stay with direct `property_id`, `listing_unit_id` and immutable `unit_snapshot`. |
| `reviews` | One review per verified stay; direct, validated `property_id`; private stay link. |
| `review_revisions` | Restricted append-only edit/moderation history. |
| `owner_responses` | At most one response per review; private owner linkage. |
| `reports` | Private reports against allow-listed target types. |
| `moderation_records` | Append-only admin decision/audit log. |

`public_reviews` is a view, not a ninth Group B table. It exposes published review content only and excludes reviewer identity, `verified_stay_id`, request IDs and proof paths.

## Key constraints

- `properties` has `property_type`: `pg`, `flat`, `residential_mess`; `rental_mode`: `entire_property`, `sub_units`.
- `listing_units.rental_basis`: `per_bed`, `per_room`, `entire_property`. `gender_policy`, `notice_period_days` and `lock_in_months` live on the listing unit because terms may differ within one property.
- `listing_units.property_id` is a simple FK. Active-only mode alignment is enforced by parent-locking triggers. Archived units retain historical basis and do not block mode switching.
- Entire-property mode allows one active entire-property unit with inventory 1. Sub-units mode allows active per-bed/per-room units. Physical overlap between sub-unit offers still requires owner declaration and moderation.
- `available_inventory = total_inventory - occupied_inventory` is generated. Price rollups are PostgreSQL-managed.
- Per-bed inventory assumes one student per bed; `expected_occupants = 1`. Room-sharing size is separate.
- Shared physical beds require explicit disclosure and trusted manual approval before publication.
- One active default meal plan maximum per listing unit. Student-arranged food has no active meal plan; included food has a zero-extra default plan.
- Charge basis conversion is explicit: per-bed/per-room divides by room-sharing size; per-room/per-person multiplies by expected occupants; entire-property/per-room is rejected; other accepted combinations apply directly.
- Annual charges contribute 1/12 to monthly comparison; full annual amount enters move-in cash only when `due_at_move_in = true`. Monthly charges enter first-month move-in cash; one-time charges count only when due at move-in.
- Direct `property_id` on `verified_stays` and `reviews` is validated against related records.
- Reviews are unique per verified stay. Public review access must withhold identity columns at both view and base-table grant/RLS layers.

## Migration boundary

Group A is the first migration. Group B is a later migration after Release 1. The implementation migration is stored at `supabase/migrations/20261215000100_core_marketplace.sql` in the supplied Phase 1 package.
