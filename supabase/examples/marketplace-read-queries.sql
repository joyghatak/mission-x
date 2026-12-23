-- Mission X: public listing discovery and pricing query examples.
-- These examples are read-only. They intentionally use the public-safe views
-- for listing discovery rather than selecting private property columns.

-- 1. Discover available listings around New Town within a monthly budget.
select
  p.id as property_id,
  p.title,
  p.property_type,
  p.locality,
  p.city,
  lu.id as listing_unit_id,
  lu.label as unit_label,
  lu.rental_basis,
  lu.base_rent_inr,
  lu.estimated_per_person_monthly_min_inr,
  lu.estimated_per_person_monthly_max_inr,
  lu.available_inventory
from public.public_properties as p
join public.public_listing_units as lu
  on lu.property_id = p.id
where p.city = 'Kolkata'
  and p.locality ilike '%New Town%'
  and lu.available_inventory > 0
  and lu.estimated_per_person_monthly_max_inr <= 15000
order by lu.estimated_per_person_monthly_max_inr asc, p.title asc;

-- 2. Search by property type and gender policy.
select
  p.title,
  p.locality,
  p.property_type,
  lu.label,
  lu.gender_policy,
  lu.rental_basis,
  lu.estimated_per_person_monthly_min_inr,
  lu.estimated_per_person_monthly_max_inr
from public.public_properties as p
join public.public_listing_units as lu
  on lu.property_id = p.id
where p.city = 'Kolkata'
  and p.property_type = 'pg'
  and lu.gender_policy in ('girls', 'any')
  and lu.available_inventory > 0
order by lu.estimated_per_person_monthly_min_inr asc;

-- 3. Show active amenities for a public property.
-- Replace the UUID placeholder with a property ID returned by query 1 or 2.
select
  a.name,
  a.category
from public.property_amenities as pa
join public.amenities as a
  on a.id = pa.amenity_id
join public.public_properties as p
  on p.id = pa.property_id
where p.id = '<PROPERTY_UUID>'::uuid
  and a.is_active
order by a.category, a.name;

-- 4. Explain mandatory and optional charges for a public listing unit.
-- Replace the UUID placeholder with a listing_unit_id returned by query 1 or 2.
select
  ci.charge_type,
  ci.amount_type,
  ci.amount_inr,
  ci.minimum_amount_inr,
  ci.maximum_amount_inr,
  ci.frequency,
  ci.is_mandatory,
  ci.is_refundable,
  ci.due_at_move_in,
  ci.charge_basis,
  ci.paid_to,
  ci.basis_note,
  ci.refund_terms
from public.charge_items as ci
join public.public_listing_units as lu
  on lu.id = ci.listing_unit_id
where lu.id = '<LISTING_UNIT_UUID>'::uuid
  and ci.is_active
order by ci.is_mandatory desc, ci.frequency, ci.charge_type;

-- 5. Show meal options for a public listing unit.
select
  mp.name,
  mp.weekday_meal_count,
  mp.weekend_meal_count,
  mp.monthly_extra_cost_inr,
  mp.is_default
from public.meal_plans as mp
join public.public_listing_units as lu
  on lu.id = mp.listing_unit_id
where lu.id = '<LISTING_UNIT_UUID>'::uuid
  and mp.is_active
order by mp.is_default desc, mp.monthly_extra_cost_inr asc;

-- 6. Summarize live inventory by locality.
select
  p.locality,
  count(distinct p.id) as property_count,
  count(lu.id) as listing_unit_count,
  sum(lu.available_inventory) as available_inventory,
  min(lu.estimated_per_person_monthly_min_inr) as lowest_monthly_estimate_inr,
  max(lu.estimated_per_person_monthly_max_inr) as highest_monthly_estimate_inr
from public.public_properties as p
join public.public_listing_units as lu
  on lu.property_id = p.id
where p.city = 'Kolkata'
  and lu.available_inventory > 0
group by p.locality
order by p.locality;

-- 7. List the active institution catalogue used by student profiles.
select
  id,
  name,
  slug,
  city,
  state
from public.institutions
where is_active
order by city, name;
