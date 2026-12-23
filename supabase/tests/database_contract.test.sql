-- Mission X Release 1 database contract tests.
-- Run with: npx supabase test db
-- These tests validate the Group A schema and selected deterministic pricing
-- rules. They do not replace JWT-based end-to-end RLS/security testing.

begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(47);

-- ---------------------------------------------------------------------------
-- Group A: all 12 Release 1 base tables must exist.
-- ---------------------------------------------------------------------------
select has_table('public', 'institutions', 'institutions table exists');
select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'user_roles', 'user_roles table exists');
select has_table('public', 'properties', 'properties table exists');
select has_table('public', 'property_private_details', 'property_private_details table exists');
select has_table('public', 'listing_units', 'listing_units table exists');
select has_table('public', 'property_photos', 'property_photos table exists');
select has_table('public', 'amenities', 'amenities table exists');
select has_table('public', 'property_amenities', 'property_amenities table exists');
select has_table('public', 'meal_plans', 'meal_plans table exists');
select has_table('public', 'charge_items', 'charge_items table exists');
select has_table('public', 'contact_inquiries', 'contact_inquiries table exists');

-- ---------------------------------------------------------------------------
-- Row Level Security must be enabled on every Group A base table.
-- ---------------------------------------------------------------------------
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.institutions')), false),
  'RLS enabled on institutions'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.profiles')), false),
  'RLS enabled on profiles'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.user_roles')), false),
  'RLS enabled on user_roles'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.properties')), false),
  'RLS enabled on properties'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.property_private_details')), false),
  'RLS enabled on property_private_details'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.listing_units')), false),
  'RLS enabled on listing_units'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.property_photos')), false),
  'RLS enabled on property_photos'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.amenities')), false),
  'RLS enabled on amenities'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.property_amenities')), false),
  'RLS enabled on property_amenities'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.meal_plans')), false),
  'RLS enabled on meal_plans'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.charge_items')), false),
  'RLS enabled on charge_items'
);
select ok(
  coalesce((select c.relrowsecurity from pg_catalog.pg_class c
    where c.oid = to_regclass('public.contact_inquiries')), false),
  'RLS enabled on contact_inquiries'
);

-- ---------------------------------------------------------------------------
-- Public-safe views must exist and use security_invoker.
-- ---------------------------------------------------------------------------
select has_view('public', 'public_properties', 'public_properties view exists');
select has_view('public', 'public_listing_units', 'public_listing_units view exists');

select ok(
  coalesce((select 'security_invoker=true' = any(c.reloptions)
    from pg_catalog.pg_class c
    where c.oid = to_regclass('public.public_properties')), false),
  'public_properties uses security_invoker'
);
select ok(
  coalesce((select 'security_invoker=true' = any(c.reloptions)
    from pg_catalog.pg_class c
    where c.oid = to_regclass('public.public_listing_units')), false),
  'public_listing_units uses security_invoker'
);

-- Public views must not expose private identity, address, or moderation fields.
select ok(
  not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_properties'
      and column_name in (
        'owner_id',
        'exact_street_address',
        'exact_latitude',
        'owner_contact_phone'
      )
  ),
  'public_properties excludes owner identity and exact private address fields'
);
select ok(
  not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_listing_units'
      and column_name in (
        'occupied_inventory',
        'shared_bed_manual_approved',
        'owner_id'
      )
  ),
  'public_listing_units excludes internal inventory and approval fields'
);
select ok(
  not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_properties'
      and column_name in ('owner_contact_email', 'owner_contact_name')
  ),
  'public_properties excludes owner contact details'
);
select ok(
  not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_listing_units'
      and column_name in ('created_at', 'updated_at')
  ),
  'public_listing_units excludes internal record timestamps'
);

-- ---------------------------------------------------------------------------
-- API privilege boundaries for sensitive data and trusted RPCs.
-- ---------------------------------------------------------------------------
select ok(
  not has_table_privilege('anon', 'public.property_private_details', 'SELECT'),
  'anonymous role cannot read exact property addresses or owner contact details'
);
select ok(
  not has_table_privilege('anon', 'public.profiles', 'SELECT'),
  'anonymous role cannot read student profiles'
);
select ok(
  not has_table_privilege('anon', 'public.user_roles', 'SELECT'),
  'anonymous role cannot read role assignments'
);
select ok(
  not has_column_privilege('anon', 'public.properties', 'owner_id', 'SELECT'),
  'anonymous role cannot select property owner_id'
);
select ok(
  not has_column_privilege('anon', 'public.listing_units', 'occupied_inventory', 'SELECT'),
  'anonymous role cannot select internal occupied inventory'
);
select ok(
  not has_function_privilege('anon', 'public.create_contact_inquiry(uuid,text,boolean)', 'EXECUTE'),
  'anonymous role cannot execute the contact inquiry RPC'
);
select ok(
  not has_function_privilege('anon', 'public.request_owner_role()', 'EXECUTE'),
  'anonymous role cannot request an owner role'
);
select ok(
  not has_function_privilege('anon', 'private.has_role(uuid,public.app_role)', 'EXECUTE'),
  'anonymous role cannot probe arbitrary user role membership'
);
select ok(
  has_table_privilege('anon', 'public.public_properties', 'SELECT'),
  'anonymous role can select the public-safe properties view'
);
select ok(
  has_table_privilege('anon', 'public.public_listing_units', 'SELECT'),
  'anonymous role can select the public-safe listing units view'
);

-- ---------------------------------------------------------------------------
-- Pricing normalization: charge basis must be converted to the advertised
-- rental basis before the listing-unit pricing rollup is calculated.
-- ---------------------------------------------------------------------------
select is(
  private.normalise_charge_amount(
    600::numeric,
    'per_bed'::public.rental_basis,
    'per_room'::public.charge_basis,
    1,
    3
  ),
  200::numeric,
  'per-room charge is divided by room size for a per-bed listing'
);

select is(
  private.normalise_charge_amount(
    150::numeric,
    'per_room'::public.rental_basis,
    'per_person'::public.charge_basis,
    2,
    2
  ),
  300::numeric,
  'per-person charge is multiplied by occupants for a per-room listing'
);

select is(
  private.normalise_charge_amount(
    1250::numeric,
    'entire_property'::public.rental_basis,
    'per_person'::public.charge_basis,
    3,
    null
  ),
  3750::numeric,
  'per-person charge is multiplied by occupants for an entire-property listing'
);

select is(
  private.normalise_charge_amount(
    250::numeric,
    'per_bed'::public.rental_basis,
    'per_person'::public.charge_basis,
    1,
    4
  ),
  250::numeric,
  'per-person charge is unchanged for a per-bed listing'
);

select throws_ok(
  $$
    select private.normalise_charge_amount(
      100::numeric,
      'entire_property'::public.rental_basis,
      'per_room'::public.charge_basis,
      2,
      null
    )
  $$,
  'P0001',
  'per_room charges are not supported for entire_property offerings; use per_unit or provide a separately modelled charge',
  'per-room charges are rejected for entire-property listings'
);

select * from finish();
rollback;
