-- Mission X college demo: READ-ONLY inspection queries.
-- Run these in Supabase SQL Editor for mission-x-dev.
-- These statements do not change rows or publish the draft demonstration property.

-- 1) List the Release 1 public-schema base tables.
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;

-- 2) Confirm the two public-safe discovery views.
select table_name
from information_schema.views
where table_schema = 'public'
  and table_name in ('public_properties', 'public_listing_units')
order by table_name;

-- 3) Show RLS status for public-schema base tables.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
order by c.relname;

-- 4) Inspect the seeded demo property and its listing unit.
-- No exact address, exact coordinates, private notes or owner contacts are selected.
select
  p.id as property_id,
  p.title,
  p.property_type,
  p.rental_mode,
  p.locality,
  p.city,
  p.state,
  p.publication_status,
  p.is_active as property_active,
  lu.id as listing_unit_id,
  lu.label as listing_label,
  lu.rental_basis,
  lu.base_rent_inr,
  lu.expected_occupants,
  lu.room_sharing_size,
  lu.total_inventory,
  lu.occupied_inventory,
  lu.available_inventory,
  lu.gender_policy,
  lu.food_policy,
  lu.wifi_policy,
  lu.water_policy,
  lu.cleaning_policy,
  lu.electricity_policy,
  lu.furnishing_status,
  lu.has_ac,
  lu.notice_period_days,
  lu.lock_in_months,
  lu.estimated_per_person_monthly_min_inr,
  lu.estimated_per_person_monthly_max_inr,
  lu.refundable_deposit_min_inr,
  lu.refundable_deposit_max_inr,
  lu.mandatory_move_in_cash_min_inr,
  lu.mandatory_move_in_cash_max_inr,
  lu.has_unknown_mandatory_monthly_cost,
  lu.has_unknown_mandatory_move_in_cost
from public.properties p
join public.listing_units lu on lu.property_id = p.id
where p.id = '9944e4e0-45a0-4431-9cc7-f7cb130f2cf8';

-- 5) List the nine demo amenities linked to this property.
select a.name, a.category
from public.property_amenities pa
join public.amenities a on a.id = pa.amenity_id
where pa.property_id = '9944e4e0-45a0-4431-9cc7-f7cb130f2cf8'
order by a.category, a.name;

-- 6) Inspect the demo listing's charge items (including the variable electricity charge).
select
  charge_type,
  amount_type,
  amount_inr,
  minimum_amount_inr,
  maximum_amount_inr,
  frequency,
  is_mandatory,
  is_refundable,
  due_at_move_in,
  charge_basis,
  paid_to,
  basis_note,
  refund_terms
from public.charge_items
where listing_unit_id = '90b1b27d-f413-4133-a478-31aa05e6519d'
order by created_at;

-- 7) Inspect demo photo metadata. The objects remain in the private draft bucket.
-- Do not turn this into public URLs or move the photos for the presentation.
select
  caption,
  bucket_id,
  status,
  storage_path,
  sort_order,
  is_primary
from public.property_photos
where property_id = '9944e4e0-45a0-4431-9cc7-f7cb130f2cf8'
order by sort_order;

-- 8) Confirm the two property-photo bucket visibility settings.
select id, public, file_size_limit
from storage.buckets
where id in ('draft-property-photos', 'property-photos')
order by id;

-- 9) Inspect security_invoker options on the public discovery views.
select c.relname as view_name, c.reloptions
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'v'
  and c.relname in ('public_properties', 'public_listing_units')
order by c.relname;
