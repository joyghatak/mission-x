-- Mission X reference data for local development.
-- This seed is intentionally limited to public catalogues. It does not create
-- auth.users, profiles, roles, properties, inquiries, or owner/contact data.
-- Re-running this file is safe: rows are upserted by their stable slugs.

insert into public.institutions (name, slug, city, state)
values
  (
    'University of Engineering & Management, Kolkata',
    'uem-kolkata',
    'Kolkata',
    'West Bengal'
  ),
  (
    'Institute of Engineering & Management, Kolkata',
    'iem-kolkata',
    'Kolkata',
    'West Bengal'
  ),
  (
    'Techno India University',
    'techno-india-university-kolkata',
    'Kolkata',
    'West Bengal'
  ),
  (
    'Amity University Kolkata',
    'amity-university-kolkata',
    'Kolkata',
    'West Bengal'
  )
on conflict (slug) do update
set
  name = excluded.name,
  city = excluded.city,
  state = excluded.state;

insert into public.amenities (name, slug, category)
values
  ('Wi-Fi', 'wifi', 'connectivity'),
  ('Air Conditioning', 'air-conditioning', 'climate'),
  ('Power Backup', 'power-backup', 'utilities'),
  ('CCTV', 'cctv', 'security'),
  ('Security Guard', 'security-guard', 'security'),
  ('Lift', 'lift', 'building'),
  ('Parking', 'parking', 'building'),
  ('Washing Machine', 'washing-machine', 'appliances'),
  ('Study Area', 'study-area', 'common-areas'),
  ('Water Purifier', 'water-purifier', 'utilities')
on conflict (slug) do update
set
  name = excluded.name,
  category = excluded.category;
