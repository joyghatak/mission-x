# Mission X — College Demo Walkthrough

## 2–3 minute presentation flow

### 1. Product problem (20 seconds)

“Mission X is a student-focused accommodation discovery marketplace. Students need to compare PGs, flats and shared accommodation using clear information about rent, deposits, facilities and availability.”

### 2. Search workflow (30 seconds)

Open the homepage, select UEM Kolkata, PG and a budget, then press **Search stays**. Explain that the form passes the selected filters in the URL to `/search`. On the search page, use **Edit search** to return to the filters, **Reset all filters** to clear them, and **Demo listing** to open the sample record.

The live public search reads `public_properties` and `public_listing_units`. It intentionally excludes drafts. An empty live result is expected until a listing is approved and published.

### 3. Example accommodation (40 seconds)

Open `/demo`. Explain the demonstration-only PG sample in Action Area I:

- ₹6,500 monthly base rent per bed.
- Twin-sharing room arrangement; 4 total beds, 1 occupied and 3 available.
- ₹6,500 refundable one-time deposit.
- ₹13,000 known first-month cash before variable electricity.
- Shared electricity bill is variable and must be confirmed separately.
- Wi-Fi, water and housekeeping are included; food is arranged by the student.
- 30-day notice period and one-month lock-in.

Show the eight images in the gallery. State clearly that they are AI-generated illustration assets, not verified photos of a real property.

### 4. Database design (45 seconds)

Explain the 12 Release 1 tables:

- Identity and campus: `institutions`, `profiles`, `user_roles`.
- Property and rental inventory: `properties`, `property_private_details`, `listing_units`.
- Photos and facilities: `property_photos`, `amenities`, `property_amenities`.
- Pricing and enquiries: `meal_plans`, `charge_items`, `contact_inquiries`.

Two public-safe views power discovery: `public_properties` and `public_listing_units`. The views use `security_invoker = true` and underlying RLS policies.

Release 2 is designed but not deployed: student verification, verified stays, reviews, owner responses and moderation.

### 5. Security and readiness (25 seconds)

Explain that all 12 Release 1 base tables have RLS enabled; exact address, exact coordinates and owner contacts are separated into `property_private_details`; draft photos stay in a private bucket; only approved photos are copied into the public bucket through a trusted approval process. The development database reconciliation recorded 23/23 checks passing on 17 December 2026. This is not a penetration test or production certification.

## Honest prototype limitations to disclose

- Search currently supports the first location, type and budget filters; campus distance ranking and map search are not implemented.
- Student/owner authentication screens and owner listing management are still to be built.
- Inquiries are not yet connected to a frontend workflow.
- The `/demo` page is a static presentation snapshot and does not publish the draft seed record.
- Release 2 is design-only.
