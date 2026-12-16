-- Mission X — Release 1: Core Marketplace
-- Logical ERD baseline plus the five approved PostgreSQL corrections.
-- Requires Supabase Auth + Storage and PostgreSQL 15+ (security_invoker views).
-- Apply to a fresh Supabase development project as the database owner.
-- Do not run against a production database without a backup and review.

begin;

create schema if not exists private;

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('student', 'owner', 'admin');
create type public.account_status as enum ('active', 'suspended', 'closed');
create type public.student_verification_status as enum ('unverified', 'provisional', 'verified');
create type public.property_type as enum ('pg', 'flat', 'residential_mess');
create type public.rental_mode as enum ('entire_property', 'sub_units');
create type public.rental_basis as enum ('per_bed', 'per_room', 'entire_property');
create type public.gender_policy as enum ('boys', 'girls', 'co_ed', 'any');
create type public.publication_status as enum ('draft', 'pending_review', 'published', 'rejected', 'suspended', 'archived');
create type public.food_policy as enum ('included', 'optional_paid', 'student_arranged');
create type public.service_policy as enum ('included', 'optional_paid', 'student_arranged', 'not_provided');
create type public.furnishing_status as enum ('unfurnished', 'semi_furnished', 'furnished', 'student_arranged');
create type public.sleeping_arrangement as enum ('individual_bed', 'bunk_bed', 'shared_double_bed', 'unfurnished_room');
create type public.electricity_policy as enum ('included', 'included_up_to_cap', 'metered_per_room', 'shared_bill', 'fixed_extra_charge');
create type public.ac_billing_policy as enum ('not_applicable', 'included', 'same_as_electricity', 'fixed_extra_charge', 'separate_metered');
create type public.charge_type as enum ('security_deposit', 'maintenance', 'brokerage', 'joining_fee', 'water_charge', 'appliance_surcharge', 'electricity_fixed', 'other');
create type public.charge_basis as enum ('per_person', 'per_room', 'per_unit');
create type public.charge_frequency as enum ('one_time', 'monthly', 'annual');
create type public.charge_amount_type as enum ('fixed', 'range', 'variable');
create type public.charge_payee as enum ('owner', 'broker', 'society');
create type public.inquiry_status as enum ('new', 'seen', 'responded', 'closed', 'withdrawn');
create type public.photo_status as enum ('draft', 'approved', 'rejected', 'archived');

-- -----------------------------------------------------------------------------
-- COMMON FUNCTIONS
-- -----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- GROUP A TABLES (12)
-- -----------------------------------------------------------------------------
create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  city text not null,
  state text not null,
  campus_latitude numeric(9,6),
  campus_longitude numeric(9,6),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint institutions_latitude_ck check (campus_latitude is null or campus_latitude between -90 and 90),
  constraint institutions_longitude_ck check (campus_longitude is null or campus_longitude between -180 and 180)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  phone text,
  phone_verified_at timestamptz,
  institution_id uuid references public.institutions(id) on delete set null,
  verification_status public.student_verification_status not null default 'unverified',
  account_status public.account_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  property_type public.property_type not null,
  rental_mode public.rental_mode not null,
  title text not null,
  description text,
  locality text not null,
  city text not null,
  state text not null,
  postal_code text,
  public_landmark text,
  -- Deliberately approximate coordinates for public discovery; exact coordinates are private.
  approximate_latitude numeric(9,6),
  approximate_longitude numeric(9,6),
  private_details_release_after_inquiry boolean not null default false,
  publication_status public.publication_status not null default 'draft',
  submitted_at timestamptz,
  published_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint properties_approx_latitude_ck check (approximate_latitude is null or approximate_latitude between -90 and 90),
  constraint properties_approx_longitude_ck check (approximate_longitude is null or approximate_longitude between -180 and 180),
  constraint properties_title_length_ck check (length(trim(title)) between 4 and 120)
);

-- Exact address and private access/landmark notes are not stored on public properties rows.
create table public.property_private_details (
  property_id uuid primary key references public.properties(id) on delete cascade,
  exact_street_address text not null,
  building_name text,
  landmark_notes text,
  owner_contact_name text,
  owner_contact_phone text,
  owner_contact_email text,
  exact_latitude numeric(9,6),
  exact_longitude numeric(9,6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint private_latitude_ck check (exact_latitude is null or exact_latitude between -90 and 90),
  constraint private_longitude_ck check (exact_longitude is null or exact_longitude between -180 and 180)
);

create table public.listing_units (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  label text not null,
  description text,
  rental_basis public.rental_basis not null,
  base_rent_inr bigint not null check (base_rent_inr >= 0),
  expected_occupants smallint not null default 1 check (expected_occupants >= 1),
  room_sharing_size smallint check (room_sharing_size is null or room_sharing_size >= 1),
  sleeping_arrangement public.sleeping_arrangement not null default 'individual_bed',
  people_per_bed smallint default 1,
  shared_bed_manual_approved boolean not null default false,
  total_inventory integer not null default 1 check (total_inventory >= 1),
  occupied_inventory integer not null default 0 check (occupied_inventory >= 0),
  available_inventory integer generated always as (total_inventory - occupied_inventory) stored,
  gender_policy public.gender_policy not null default 'any',
  notice_period_days smallint check (notice_period_days is null or notice_period_days >= 0),
  lock_in_months smallint check (lock_in_months is null or lock_in_months >= 0),
  food_policy public.food_policy not null default 'student_arranged',
  wifi_policy public.service_policy not null default 'not_provided',
  water_policy public.service_policy not null default 'included',
  cleaning_policy public.service_policy not null default 'not_provided',
  security_policy public.service_policy not null default 'not_provided',
  furnishing_status public.furnishing_status not null default 'student_arranged',
  electricity_policy public.electricity_policy not null default 'shared_bill',
  electricity_rate_per_unit_inr numeric(10,2),
  included_electricity_units integer,
  electricity_payer text check (electricity_payer is null or electricity_payer in ('owner', 'tenant', 'shared')),
  has_ac boolean not null default false,
  ac_billing_policy public.ac_billing_policy not null default 'not_applicable',
  availability_confirmed_at timestamptz,
  is_active boolean not null default true,
  mandatory_monthly_min_inr numeric(14,2) not null default 0,
  mandatory_monthly_max_inr numeric(14,2) not null default 0,
  estimated_per_person_monthly_min_inr numeric(14,2) not null default 0,
  estimated_per_person_monthly_max_inr numeric(14,2) not null default 0,
  refundable_deposit_min_inr numeric(14,2) not null default 0,
  refundable_deposit_max_inr numeric(14,2) not null default 0,
  non_refundable_upfront_min_inr numeric(14,2) not null default 0,
  non_refundable_upfront_max_inr numeric(14,2) not null default 0,
  mandatory_move_in_cash_min_inr numeric(14,2) not null default 0,
  mandatory_move_in_cash_max_inr numeric(14,2) not null default 0,
  has_unknown_mandatory_monthly_cost boolean not null default false,
  has_unknown_mandatory_move_in_cost boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listing_people_per_bed_ck check (
    (sleeping_arrangement = 'unfurnished_room' and people_per_bed is null)
    or (sleeping_arrangement <> 'unfurnished_room' and people_per_bed >= 1)
  ),
  constraint listing_shared_bed_arrangement_ck check (
    (sleeping_arrangement = 'shared_double_bed' and people_per_bed = 2)
    or (sleeping_arrangement <> 'shared_double_bed' and (people_per_bed is null or people_per_bed <= 1))
  ),
  constraint listing_per_bed_occupants_ck check (rental_basis <> 'per_bed' or expected_occupants = 1),
  constraint listing_room_charge_capacity_ck check (rental_basis <> 'per_bed' or room_sharing_size is not null),
  constraint listing_ac_policy_ck check (
    (has_ac and ac_billing_policy <> 'not_applicable')
    or (not has_ac and ac_billing_policy = 'not_applicable')
  ),
  constraint listing_electricity_cap_ck check (
    (electricity_policy = 'included_up_to_cap' and included_electricity_units is not null and included_electricity_units >= 0)
    or (electricity_policy <> 'included_up_to_cap' and included_electricity_units is null)
  ),
  constraint listing_electricity_rate_ck check (
    (electricity_policy = 'metered_per_room' and electricity_rate_per_unit_inr is not null and electricity_rate_per_unit_inr >= 0)
    or (electricity_policy <> 'metered_per_room' and electricity_rate_per_unit_inr is null)
  ),
  constraint listing_inventory_ck check (occupied_inventory <= total_inventory),
  constraint listing_entire_property_inventory_ck check (rental_basis <> 'entire_property' or total_inventory = 1),
  constraint listing_rollup_order_ck check (
    mandatory_monthly_min_inr <= mandatory_monthly_max_inr
    and estimated_per_person_monthly_min_inr <= estimated_per_person_monthly_max_inr
    and refundable_deposit_min_inr <= refundable_deposit_max_inr
    and non_refundable_upfront_min_inr <= non_refundable_upfront_max_inr
    and mandatory_move_in_cash_min_inr <= mandatory_move_in_cash_max_inr
  )
);

create table public.property_photos (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  bucket_id text not null check (bucket_id in ('draft-property-photos', 'property-photos')),
  storage_path text not null,
  caption text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  status public.photo_status not null default 'draft',
  created_at timestamptz not null default now(),
  unique (bucket_id, storage_path)
);

create table public.amenities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.property_amenities (
  property_id uuid not null references public.properties(id) on delete cascade,
  amenity_id uuid not null references public.amenities(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (property_id, amenity_id)
);

create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  listing_unit_id uuid not null references public.listing_units(id) on delete restrict,
  name text not null,
  weekday_meal_count smallint not null default 0 check (weekday_meal_count between 0 and 5),
  weekend_meal_count smallint not null default 0 check (weekend_meal_count between 0 and 5),
  monthly_extra_cost_inr bigint not null default 0 check (monthly_extra_cost_inr >= 0),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index meal_plans_one_active_default_idx
  on public.meal_plans(listing_unit_id)
  where is_default and is_active;

create table public.charge_items (
  id uuid primary key default gen_random_uuid(),
  listing_unit_id uuid not null references public.listing_units(id) on delete restrict,
  charge_type public.charge_type not null,
  amount_type public.charge_amount_type not null,
  amount_inr bigint,
  minimum_amount_inr bigint,
  maximum_amount_inr bigint,
  frequency public.charge_frequency not null,
  is_mandatory boolean not null default true,
  is_refundable boolean not null default false,
  due_at_move_in boolean not null default false,
  charge_basis public.charge_basis not null,
  paid_to public.charge_payee not null default 'owner',
  basis_note text,
  refund_terms text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint charge_amount_shape_ck check (
    (amount_type = 'fixed' and amount_inr is not null and amount_inr >= 0 and minimum_amount_inr is null and maximum_amount_inr is null)
    or (amount_type = 'range' and amount_inr is null and minimum_amount_inr is not null and maximum_amount_inr is not null and minimum_amount_inr >= 0 and maximum_amount_inr >= minimum_amount_inr)
    or (amount_type = 'variable' and amount_inr is null and minimum_amount_inr is null and maximum_amount_inr is null)
  ),
  constraint charge_refund_frequency_ck check (not is_refundable or frequency = 'one_time'),
  constraint charge_refund_terms_ck check (not is_refundable or nullif(trim(refund_terms), '') is not null),
  constraint charge_deposit_refund_ck check (charge_type <> 'security_deposit' or is_refundable)
);

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  listing_unit_id uuid not null references public.listing_units(id) on delete restrict,
  message text,
  contact_sharing_consent boolean not null default false,
  student_name_snapshot text not null,
  student_phone_snapshot text,
  status public.inquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiry_phone_consent_ck check (contact_sharing_consent or student_phone_snapshot is null)
);

create or replace function private.has_role(p_user_id uuid, p_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = p_user_id
      and ur.role = p_role
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role((select auth.uid()), 'admin'::public.app_role);
$$;

-- Caller-scoped helper. Unlike has_role(user_id, role), this cannot be used
-- to probe another account's role membership.
create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role((select auth.uid()), 'owner'::public.app_role);
$$;

create or replace function private.owns_property(p_property_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.properties p
    where p.id = p_property_id and p.owner_id = (select auth.uid())
      and private.is_owner()
  );
$$;

-- Public visibility predicate: keeps internal approval fields out of public column grants.
create or replace function private.is_listing_unit_publicly_visible(p_listing_unit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.listing_units lu
    join public.properties p on p.id = lu.property_id
    where lu.id = p_listing_unit_id
      and lu.is_active
      and (lu.people_per_bed is null or lu.people_per_bed <= 1 or lu.shared_bed_manual_approved)
      and p.publication_status = 'published'
      and p.is_active
  );
$$;

-- Checks only whether the current authenticated student has an inquiry for this property.
-- SECURITY DEFINER avoids granting callers SELECT on contact_inquiries.student_id.
create or replace function private.has_inquiry_for_property(p_property_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.contact_inquiries ci
    join public.listing_units lu on lu.id = ci.listing_unit_id
    where ci.student_id = (select auth.uid())
      and lu.property_id = p_property_id
  );
$$;

create or replace function private.guard_archived_child_record()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin()
     and current_user not in ('postgres', 'service_role') then
    if not old.is_active then
      raise exception 'Archived pricing records are immutable; create a new record for changed terms';
    end if;
    if new.is_active is distinct from old.is_active
       and (to_jsonb(new) - 'is_active' - 'updated_at') is distinct from
           (to_jsonb(old) - 'is_active' - 'updated_at') then
      raise exception 'Archive a pricing record without changing its historical terms';
    end if;
  end if;
  return new;
end;
$$;

create trigger meal_plans_archive_immutability
before update on public.meal_plans
for each row execute function private.guard_archived_child_record();

create trigger charge_items_archive_immutability
before update on public.charge_items
for each row execute function private.guard_archived_child_record();



-- -----------------------------------------------------------------------------
-- INDEXES
-- -----------------------------------------------------------------------------
create index profiles_institution_idx on public.profiles(institution_id) where institution_id is not null;
create index properties_owner_idx on public.properties(owner_id);
create index properties_public_search_idx on public.properties(city, locality, property_type)
  where publication_status = 'published' and is_active;
create index properties_institution_geo_idx on public.properties(approximate_latitude, approximate_longitude)
  where publication_status = 'published' and is_active;
create index listing_units_property_idx on public.listing_units(property_id);
create index listing_units_search_idx on public.listing_units(rental_basis, gender_policy, base_rent_inr)
  where is_active;
create index listing_units_available_idx on public.listing_units(available_inventory)
  where is_active;
create unique index listing_units_one_active_entire_idx on public.listing_units(property_id)
  where is_active and rental_basis = 'entire_property';
create index property_photos_property_idx on public.property_photos(property_id, sort_order);
create unique index property_photos_one_primary_idx on public.property_photos(property_id)
  where is_primary and status in ('draft', 'approved');
create index meal_plans_unit_idx on public.meal_plans(listing_unit_id) where is_active;
create index charge_items_unit_idx on public.charge_items(listing_unit_id) where is_active;
create unique index charge_items_one_active_fixed_electricity_idx on public.charge_items(listing_unit_id)
  where is_active and charge_type = 'electricity_fixed';
create index inquiries_student_created_idx on public.contact_inquiries(student_id, created_at desc);
create index inquiries_listing_created_idx on public.contact_inquiries(listing_unit_id, created_at desc);

-- -----------------------------------------------------------------------------
-- UPDATED_AT TRIGGERS
-- -----------------------------------------------------------------------------
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function private.set_updated_at();
create trigger properties_set_updated_at before update on public.properties
for each row execute function private.set_updated_at();
create trigger private_details_set_updated_at before update on public.property_private_details
for each row execute function private.set_updated_at();
create trigger listing_units_set_updated_at before update on public.listing_units
for each row execute function private.set_updated_at();
create trigger meal_plans_set_updated_at before update on public.meal_plans
for each row execute function private.set_updated_at();
create trigger charge_items_set_updated_at before update on public.charge_items
for each row execute function private.set_updated_at();
create trigger inquiries_set_updated_at before update on public.contact_inquiries
for each row execute function private.set_updated_at();

create or replace function private.normalise_sleeping_arrangement()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.sleeping_arrangement = 'unfurnished_room' then
    new.people_per_bed := null;
  else
    new.people_per_bed := coalesce(new.people_per_bed, 1);
  end if;
  return new;
end;
$$;

create trigger listing_units_sleeping_arrangement_normalise
before insert or update of sleeping_arrangement, people_per_bed
on public.listing_units
for each row execute function private.normalise_sleeping_arrangement();

create or replace function private.set_availability_confirmation_time()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin()
     and current_user not in ('postgres', 'service_role') then
    if tg_op = 'INSERT' then
      new.availability_confirmed_at := null;
    elsif new.availability_confirmed_at is distinct from old.availability_confirmed_at then
      -- Owners cannot forge an old/future confirmation timestamp.
      new.availability_confirmed_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger listing_units_availability_confirmation_time
before insert or update of availability_confirmed_at on public.listing_units
for each row execute function private.set_availability_confirmation_time();

-- -----------------------------------------------------------------------------
-- ACTIVE RENTAL-MODE ALIGNMENT
-- Archived listing units intentionally retain their original rental_basis.
-- Both parent mode changes and child writes lock the parent property row to avoid races.
-- -----------------------------------------------------------------------------
create or replace function private.enforce_active_listing_mode()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_mode public.rental_mode;
begin
  if new.is_active then
    select p.rental_mode into v_mode
    from public.properties p
    where p.id = new.property_id
    for update;

    if not found then
      raise exception 'Property % does not exist', new.property_id;
    end if;

    if v_mode = 'entire_property' and (new.rental_basis <> 'entire_property' or new.total_inventory <> 1) then
      raise exception 'Entire-property mode permits only one active entire_property listing unit with inventory 1';
    elsif v_mode = 'sub_units' and new.rental_basis = 'entire_property' then
      raise exception 'Sub-units mode permits only per_bed or per_room listing units';
    end if;
  end if;
  return new;
end;
$$;

create trigger listing_units_mode_guard
before insert or update of property_id, rental_basis, total_inventory, is_active
on public.listing_units
for each row execute function private.enforce_active_listing_mode();

-- Archived rental units are historical records: archive only once, then treat them as immutable.
create or replace function private.guard_archived_listing_unit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin()
     and current_user not in ('postgres', 'service_role') then
    if not old.is_active then
      raise exception 'Archived listing units are immutable; create a new unit for changed terms';
    end if;
    if new.is_active is distinct from old.is_active
       and row(
         new.id, new.property_id, new.label, new.description, new.rental_basis,
         new.base_rent_inr, new.expected_occupants, new.room_sharing_size,
         new.sleeping_arrangement, new.people_per_bed, new.shared_bed_manual_approved,
         new.total_inventory, new.occupied_inventory, new.gender_policy,
         new.notice_period_days, new.lock_in_months, new.food_policy, new.wifi_policy,
         new.water_policy, new.cleaning_policy, new.security_policy, new.furnishing_status,
         new.electricity_policy, new.electricity_rate_per_unit_inr,
         new.included_electricity_units, new.electricity_payer, new.has_ac,
         new.ac_billing_policy, new.availability_confirmed_at,
         new.mandatory_monthly_min_inr, new.mandatory_monthly_max_inr,
         new.estimated_per_person_monthly_min_inr, new.estimated_per_person_monthly_max_inr,
         new.refundable_deposit_min_inr, new.refundable_deposit_max_inr,
         new.non_refundable_upfront_min_inr, new.non_refundable_upfront_max_inr,
         new.mandatory_move_in_cash_min_inr, new.mandatory_move_in_cash_max_inr,
         new.has_unknown_mandatory_monthly_cost,
         new.has_unknown_mandatory_move_in_cost, new.created_at
       ) is distinct from row(
         old.id, old.property_id, old.label, old.description, old.rental_basis,
         old.base_rent_inr, old.expected_occupants, old.room_sharing_size,
         old.sleeping_arrangement, old.people_per_bed, old.shared_bed_manual_approved,
         old.total_inventory, old.occupied_inventory, old.gender_policy,
         old.notice_period_days, old.lock_in_months, old.food_policy, old.wifi_policy,
         old.water_policy, old.cleaning_policy, old.security_policy, old.furnishing_status,
         old.electricity_policy, old.electricity_rate_per_unit_inr,
         old.included_electricity_units, old.electricity_payer, old.has_ac,
         old.ac_billing_policy, old.availability_confirmed_at,
         old.mandatory_monthly_min_inr, old.mandatory_monthly_max_inr,
         old.estimated_per_person_monthly_min_inr, old.estimated_per_person_monthly_max_inr,
         old.refundable_deposit_min_inr, old.refundable_deposit_max_inr,
         old.non_refundable_upfront_min_inr, old.non_refundable_upfront_max_inr,
         old.mandatory_move_in_cash_min_inr, old.mandatory_move_in_cash_max_inr,
         old.has_unknown_mandatory_monthly_cost,
         old.has_unknown_mandatory_move_in_cost, old.created_at
       ) then
      raise exception 'Archive a listing unit without changing its historical terms';
    end if;
  end if;
  return new;
end;
$$;

create trigger listing_units_archive_immutability
before update on public.listing_units
for each row execute function private.guard_archived_listing_unit();

create or replace function private.prevent_invalid_property_mode_switch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.rental_mode is distinct from old.rental_mode then
    if new.rental_mode = 'entire_property' and exists (
      select 1 from public.listing_units lu
      where lu.property_id = new.id and lu.is_active
        and (lu.rental_basis <> 'entire_property' or lu.total_inventory <> 1)
    ) then
      raise exception 'Archive incompatible active sub-unit listings before switching to entire_property mode';
    elsif new.rental_mode = 'sub_units' and exists (
      select 1 from public.listing_units lu
      where lu.property_id = new.id and lu.is_active
        and lu.rental_basis = 'entire_property'
    ) then
      raise exception 'Archive active entire-property listing before switching to sub_units mode';
    end if;
  end if;
  return new;
end;
$$;

create trigger properties_mode_guard
before update of rental_mode on public.properties
for each row execute function private.prevent_invalid_property_mode_switch();

-- -----------------------------------------------------------------------------
-- CHARGE BASIS VALIDATION AND PRICING NORMALISATION
-- -----------------------------------------------------------------------------
create or replace function private.normalise_charge_amount(
  p_amount numeric,
  p_rental_basis public.rental_basis,
  p_charge_basis public.charge_basis,
  p_expected_occupants integer,
  p_room_sharing_size integer
)
returns numeric
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_amount is null then return null; end if;

  if p_rental_basis = 'per_bed' then
    if p_charge_basis = 'per_room' then
      if coalesce(p_room_sharing_size, 0) < 1 then
        raise exception 'per_room charges on per_bed offerings require room_sharing_size';
      end if;
      return p_amount / p_room_sharing_size;
    end if;
    return p_amount;
  elsif p_rental_basis = 'per_room' then
    if p_charge_basis = 'per_person' then
      return p_amount * p_expected_occupants;
    end if;
    return p_amount;
  else -- entire_property
    if p_charge_basis = 'per_room' then
      raise exception 'per_room charges are not supported for entire_property offerings; use per_unit or provide a separately modelled charge';
    elsif p_charge_basis = 'per_person' then
      return p_amount * p_expected_occupants;
    end if;
    return p_amount;
  end if;
end;
$$;

create or replace function private.validate_charge_basis()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_basis public.rental_basis;
  v_occupants integer;
  v_room_size integer;
begin
  select rental_basis, expected_occupants, room_sharing_size
    into v_basis, v_occupants, v_room_size
  from public.listing_units
  where id = new.listing_unit_id;

  if not found then raise exception 'Listing unit % does not exist', new.listing_unit_id; end if;
  perform private.normalise_charge_amount(0, v_basis, new.charge_basis, v_occupants, v_room_size);
  return new;
end;
$$;

create trigger charge_items_basis_guard
before insert or update of listing_unit_id, charge_basis
on public.charge_items
for each row execute function private.validate_charge_basis();

create or replace function private.validate_existing_charge_bases()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
begin
  for r in select * from public.charge_items where listing_unit_id = new.id and is_active loop
    perform private.normalise_charge_amount(0, new.rental_basis, r.charge_basis, new.expected_occupants, new.room_sharing_size);
  end loop;
  return new;
end;
$$;

create trigger listing_units_charge_basis_revalidation
before update of rental_basis, expected_occupants, room_sharing_size
on public.listing_units
for each row execute function private.validate_existing_charge_bases();

create or replace function private.recalculate_listing_unit(p_listing_unit_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_unit public.listing_units%rowtype;
  v_month_min numeric(14,2) := 0;
  v_month_max numeric(14,2) := 0;
  v_deposit_min numeric(14,2) := 0;
  v_deposit_max numeric(14,2) := 0;
  v_nonref_min numeric(14,2) := 0;
  v_nonref_max numeric(14,2) := 0;
  v_move_min numeric(14,2) := 0;
  v_move_max numeric(14,2) := 0;
  v_unknown boolean := false;
  v_unknown_move_in boolean := false;
  r record;
  v_min numeric;
  v_max numeric;
begin
  select * into v_unit from public.listing_units where id = p_listing_unit_id for update;
  if not found then return; end if;

  v_month_min := v_unit.base_rent_inr;
  v_month_max := v_unit.base_rent_inr;
  v_move_min := v_unit.base_rent_inr;
  v_move_max := v_unit.base_rent_inr;

  for r in
    select * from public.charge_items
    where listing_unit_id = p_listing_unit_id and is_active and is_mandatory
  loop
    if r.amount_type = 'variable' then
      if r.frequency in ('monthly', 'annual') then v_unknown := true; end if;
      if r.frequency = 'monthly' or (r.due_at_move_in and r.frequency in ('annual', 'one_time')) then
        v_unknown_move_in := true;
      end if;
      continue;
    end if;

    v_min := private.normalise_charge_amount(
      case when r.amount_type = 'fixed' then r.amount_inr else r.minimum_amount_inr end,
      v_unit.rental_basis, r.charge_basis, v_unit.expected_occupants, v_unit.room_sharing_size
    );
    v_max := private.normalise_charge_amount(
      case when r.amount_type = 'fixed' then r.amount_inr else r.maximum_amount_inr end,
      v_unit.rental_basis, r.charge_basis, v_unit.expected_occupants, v_unit.room_sharing_size
    );

    if r.frequency = 'monthly' then
      v_month_min := v_month_min + v_min;
      v_month_max := v_month_max + v_max;
      v_move_min := v_move_min + v_min;
      v_move_max := v_move_max + v_max;
    elsif r.frequency = 'annual' then
      v_month_min := v_month_min + (v_min / 12);
      v_month_max := v_month_max + (v_max / 12);
      if r.due_at_move_in then
        v_move_min := v_move_min + v_min;
        v_move_max := v_move_max + v_max;
        if not r.is_refundable then
          v_nonref_min := v_nonref_min + v_min;
          v_nonref_max := v_nonref_max + v_max;
        end if;
      end if;
    elsif r.frequency = 'one_time' and r.due_at_move_in then
      v_move_min := v_move_min + v_min;
      v_move_max := v_move_max + v_max;
      if r.is_refundable then
        v_deposit_min := v_deposit_min + v_min;
        v_deposit_max := v_deposit_max + v_max;
      else
        v_nonref_min := v_nonref_min + v_min;
        v_nonref_max := v_nonref_max + v_max;
      end if;
    end if;
  end loop;

  update public.listing_units
  set mandatory_monthly_min_inr = round(v_month_min, 2),
      mandatory_monthly_max_inr = round(v_month_max, 2),
      estimated_per_person_monthly_min_inr = round(v_month_min / v_unit.expected_occupants, 2),
      estimated_per_person_monthly_max_inr = round(v_month_max / v_unit.expected_occupants, 2),
      refundable_deposit_min_inr = round(v_deposit_min, 2),
      refundable_deposit_max_inr = round(v_deposit_max, 2),
      non_refundable_upfront_min_inr = round(v_nonref_min, 2),
      non_refundable_upfront_max_inr = round(v_nonref_max, 2),
      mandatory_move_in_cash_min_inr = round(v_move_min, 2),
      mandatory_move_in_cash_max_inr = round(v_move_max, 2),
      has_unknown_mandatory_monthly_cost = v_unknown,
      has_unknown_mandatory_move_in_cost = v_unknown_move_in
  where id = p_listing_unit_id;
end;
$$;

create or replace function private.recalculate_listing_unit_from_charge()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.recalculate_listing_unit(old.listing_unit_id);
    return old;
  else
    perform private.recalculate_listing_unit(new.listing_unit_id);
    if tg_op = 'UPDATE' and old.listing_unit_id is distinct from new.listing_unit_id then
      perform private.recalculate_listing_unit(old.listing_unit_id);
    end if;
    return new;
  end if;
end;
$$;

create trigger charge_items_recalculate
 after insert or update or delete on public.charge_items
 for each row execute function private.recalculate_listing_unit_from_charge();

create or replace function private.recalculate_listing_unit_from_unit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.recalculate_listing_unit(new.id);
  return new;
end;
$$;

create trigger listing_units_recalculate
 after insert or update of base_rent_inr, expected_occupants, room_sharing_size, rental_basis
 on public.listing_units
 for each row execute function private.recalculate_listing_unit_from_unit();

-- A fixed electricity policy must have exactly one active mandatory monthly fixed charge,
-- and an electricity_fixed charge cannot exist under another policy. Deferred checks allow
-- the listing unit and its charge item to be created/updated in one transaction.
create or replace function private.check_fixed_electricity_charge(p_unit_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_policy public.electricity_policy;
  v_count integer;
  v_status public.publication_status;
  v_is_active boolean;
begin
  select lu.electricity_policy, p.publication_status, lu.is_active into v_policy, v_status, v_is_active
  from public.listing_units lu join public.properties p on p.id = lu.property_id
  where lu.id = p_unit_id;
  if not found or not v_is_active or v_status not in ('pending_review', 'published') then return; end if;
  select count(*) into v_count from public.charge_items
    where listing_unit_id = p_unit_id and is_active and charge_type = 'electricity_fixed'
      and amount_type = 'fixed' and frequency = 'monthly' and is_mandatory;
  if v_policy = 'fixed_extra_charge' and v_count <> 1 then
    raise exception 'fixed_extra_charge electricity policy requires exactly one active mandatory fixed monthly electricity_fixed charge';
  elsif v_policy <> 'fixed_extra_charge' and v_count <> 0 then
    raise exception 'electricity_fixed charge requires electricity_policy=fixed_extra_charge';
  end if;
end;
$$;

create or replace function private.defer_fixed_electricity_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'listing_units' then
    perform private.check_fixed_electricity_charge(new.id);
  elsif tg_op = 'DELETE' then
    perform private.check_fixed_electricity_charge(old.listing_unit_id);
  else
    perform private.check_fixed_electricity_charge(new.listing_unit_id);
    if tg_op = 'UPDATE' and old.listing_unit_id is distinct from new.listing_unit_id then
      perform private.check_fixed_electricity_charge(old.listing_unit_id);
    end if;
  end if;
  return null;
end;
$$;

create constraint trigger listing_units_electricity_charge_ck
 after insert or update of electricity_policy, is_active on public.listing_units
 deferrable initially deferred for each row
 execute function private.defer_fixed_electricity_check();

create constraint trigger charge_items_electricity_charge_ck
 after insert or update or delete on public.charge_items
 deferrable initially deferred for each row
 execute function private.defer_fixed_electricity_check();

-- Owner-facing writes cannot alter moderation decisions or derived price fields.
create or replace function private.protect_property_managed_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.publication_status = 'published' and old.publication_status <> 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  if auth.uid() is not null and not private.is_admin() and current_user not in ('postgres', 'service_role') then
    if tg_op = 'INSERT' then
      if new.owner_id <> (select auth.uid()) then raise exception 'A property must belong to the signed-in owner'; end if;
      new.publication_status := 'draft';
      new.submitted_at := null;
      new.published_at := null;
      new.is_active := true;
    else
      if new.id is distinct from old.id
        or new.created_at is distinct from old.created_at
        or new.owner_id is distinct from old.owner_id
        or new.is_active is distinct from old.is_active
        or new.publication_status is distinct from old.publication_status
        or new.submitted_at is distinct from old.submitted_at
        or new.published_at is distinct from old.published_at
        or new.is_active is distinct from old.is_active
        then
        raise exception 'Owners cannot directly change ownership, publication or administrative status fields';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger properties_protect_moderation_fields
before insert or update on public.properties
for each row execute function private.protect_property_managed_fields();

create or replace function private.protect_listing_rollups()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() and current_user not in ('postgres', 'service_role') then
    if tg_op = 'INSERT' then
      -- Owners cannot self-approve shared-bed arrangements or supply cached totals.
      new.shared_bed_manual_approved := false;
      new.mandatory_monthly_min_inr := 0;
      new.mandatory_monthly_max_inr := 0;
      new.estimated_per_person_monthly_min_inr := 0;
      new.estimated_per_person_monthly_max_inr := 0;
      new.refundable_deposit_min_inr := 0;
      new.refundable_deposit_max_inr := 0;
      new.non_refundable_upfront_min_inr := 0;
      new.non_refundable_upfront_max_inr := 0;
      new.mandatory_move_in_cash_min_inr := 0;
      new.mandatory_move_in_cash_max_inr := 0;
      new.has_unknown_mandatory_monthly_cost := false;
      new.has_unknown_mandatory_move_in_cost := false;
    else
      if new.id is distinct from old.id
        or new.property_id is distinct from old.property_id
        or new.created_at is distinct from old.created_at
        or new.shared_bed_manual_approved is distinct from old.shared_bed_manual_approved
        or new.mandatory_monthly_min_inr is distinct from old.mandatory_monthly_min_inr
        or new.mandatory_monthly_max_inr is distinct from old.mandatory_monthly_max_inr
        or new.estimated_per_person_monthly_min_inr is distinct from old.estimated_per_person_monthly_min_inr
        or new.estimated_per_person_monthly_max_inr is distinct from old.estimated_per_person_monthly_max_inr
        or new.refundable_deposit_min_inr is distinct from old.refundable_deposit_min_inr
        or new.refundable_deposit_max_inr is distinct from old.refundable_deposit_max_inr
        or new.non_refundable_upfront_min_inr is distinct from old.non_refundable_upfront_min_inr
        or new.non_refundable_upfront_max_inr is distinct from old.non_refundable_upfront_max_inr
        or new.mandatory_move_in_cash_min_inr is distinct from old.mandatory_move_in_cash_min_inr
        or new.mandatory_move_in_cash_max_inr is distinct from old.mandatory_move_in_cash_max_inr
        or new.has_unknown_mandatory_monthly_cost is distinct from old.has_unknown_mandatory_monthly_cost
        or new.has_unknown_mandatory_move_in_cost is distinct from old.has_unknown_mandatory_move_in_cost then
        raise exception 'Pricing rollups, shared-bed approval and available inventory are database-managed fields';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger listing_units_protect_rollups
before insert or update on public.listing_units
for each row execute function private.protect_listing_rollups();

create or replace function private.protect_property_photo_publication()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() and current_user not in ('postgres', 'service_role') then
    if tg_op = 'INSERT' then
      if new.bucket_id <> 'draft-property-photos' or new.status <> 'draft' then
        raise exception 'Owners can create draft photo records only; publication is server/admin controlled';
      end if;
      if new.storage_path !~* ('^' || new.property_id::text || '/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$') then
        raise exception 'Photo paths must use the property UUID folder and a random UUID filename';
      end if;
    else
      if new.property_id is distinct from old.property_id
        or new.bucket_id is distinct from old.bucket_id
        or new.storage_path is distinct from old.storage_path
        or new.created_at is distinct from old.created_at then
        raise exception 'Owners cannot move or replace photo objects directly';
      end if;
      if new.status is distinct from old.status
        and not (old.bucket_id = 'draft-property-photos' and old.status = 'draft' and new.status = 'archived') then
        raise exception 'Owners may archive draft photos only; publication decisions are admin/server controlled';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger property_photos_protect_publication
before insert or update on public.property_photos
for each row execute function private.protect_property_photo_publication();

create or replace function private.check_meal_plan_policy(p_unit_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_food_policy public.food_policy;
  v_status public.publication_status;
  v_is_active boolean;
  v_active_count integer;
  v_default_count integer;
  v_default_extra bigint;
begin
  select lu.food_policy, p.publication_status, lu.is_active into v_food_policy, v_status, v_is_active
  from public.listing_units lu join public.properties p on p.id = lu.property_id
  where lu.id = p_unit_id;
  if not found or not v_is_active or v_status not in ('pending_review', 'published') then return; end if;
  select count(*), count(*) filter (where is_default)
    into v_active_count, v_default_count
  from public.meal_plans where listing_unit_id = p_unit_id and is_active;

  if v_food_policy = 'student_arranged' and v_active_count > 0 then
    raise exception 'student_arranged food policy cannot have active meal plans';
  elsif v_food_policy in ('included', 'optional_paid') and v_active_count = 0 then
    raise exception 'A listing that provides or offers paid food must have an active meal plan';
  elsif v_food_policy in ('included', 'optional_paid') and v_default_count <> 1 then
    raise exception 'A listing with active meal plans must have exactly one active default plan';
  end if;

  if v_food_policy = 'included' then
    select monthly_extra_cost_inr into v_default_extra
    from public.meal_plans
    where listing_unit_id = p_unit_id and is_active and is_default;
    if v_default_extra <> 0 then
      raise exception 'The default included meal plan must have zero monthly extra cost';
    end if;
  end if;
end;
$$;

create or replace function private.defer_meal_plan_policy_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'listing_units' then
    perform private.check_meal_plan_policy(new.id);
  elsif tg_op = 'DELETE' then
    perform private.check_meal_plan_policy(old.listing_unit_id);
  else
    perform private.check_meal_plan_policy(new.listing_unit_id);
    if tg_op = 'UPDATE' and old.listing_unit_id is distinct from new.listing_unit_id then
      perform private.check_meal_plan_policy(old.listing_unit_id);
    end if;
  end if;
  return null;
end;
$$;

create constraint trigger listing_units_meal_policy_ck
 after insert or update of food_policy, is_active on public.listing_units
 deferrable initially deferred for each row
 execute function private.defer_meal_plan_policy_check();

create constraint trigger meal_plans_policy_ck
 after insert or update or delete on public.meal_plans
 deferrable initially deferred for each row
 execute function private.defer_meal_plan_policy_check();

create or replace function private.validate_property_configuration(p_property_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_status public.publication_status;
begin
  select publication_status into v_status from public.properties where id = p_property_id;
  for r in select id, people_per_bed, shared_bed_manual_approved
           from public.listing_units where property_id = p_property_id and is_active loop
    perform private.check_fixed_electricity_charge(r.id);
    perform private.check_meal_plan_policy(r.id);
    if v_status = 'published' and r.people_per_bed > 1
       and not r.shared_bed_manual_approved then
      raise exception 'A listing with more than one person per physical bed requires recorded manual approval before publication';
    end if;
  end loop;
end;
$$;

create or replace function private.validate_property_on_submission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.publication_status in ('pending_review', 'published')
     and new.publication_status is distinct from old.publication_status then
    perform private.validate_property_configuration(new.id);
  end if;
  return new;
end;
$$;

create trigger properties_validate_configuration
 after update of publication_status on public.properties
 for each row execute function private.validate_property_on_submission();

-- -----------------------------------------------------------------------------
-- AUTH / OWNER ONBOARDING / CONTACT INQUIRY RPCs
-- -----------------------------------------------------------------------------
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, phone, phone_verified_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    new.phone,
    new.phone_confirmed_at
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
 after insert on auth.users
 for each row execute function private.handle_new_auth_user();

create or replace function public.request_owner_role()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if exists (select 1 from public.profiles where id = v_uid and account_status <> 'active') then
    raise exception 'This account is not active';
  end if;
  insert into public.user_roles(user_id, role)
  values (v_uid, 'owner')
  on conflict do nothing;
end;
$$;

create or replace function public.submit_property_for_review(p_property_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_units integer;
  v_private_details integer;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if not private.has_role(v_uid, 'owner'::public.app_role) then raise exception 'Owner role required'; end if;

  select count(*) into v_units from public.listing_units
    where property_id = p_property_id and is_active;
  select count(*) into v_private_details from public.property_private_details
    where property_id = p_property_id;

  update public.properties
  set publication_status = 'pending_review', submitted_at = now()
  where id = p_property_id and owner_id = v_uid
    and publication_status in ('draft', 'rejected', 'published');

  if not found then raise exception 'Property not found, not owned by you, or not eligible for submission/re-review'; end if;
  if v_units < 1 or v_private_details <> 1 then
    raise exception 'Add at least one active listing unit and the private address before submitting for review';
  end if;
end;
$$;

create or replace function public.create_contact_inquiry(
  p_listing_unit_id uuid,
  p_message text default null,
  p_contact_sharing_consent boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_name text;
  v_phone text;
  v_verified_at timestamptz;
  v_unit_active boolean;
  v_unit_available integer;
  v_property_id uuid;
  v_property_status public.publication_status;
  v_student_verification public.student_verification_status;
  v_count integer;
  v_inquiry_id uuid;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if not private.has_role(v_uid, 'student'::public.app_role) then raise exception 'Student role required'; end if;
  if exists (select 1 from public.profiles where id = v_uid and account_status <> 'active') then
    raise exception 'This account is not active';
  end if;

  select display_name, phone, phone_verified_at, verification_status
    into v_name, v_phone, v_verified_at, v_student_verification
  from public.profiles where id = v_uid;
  if v_verified_at is null or v_phone is null then raise exception 'A verified phone number is required to contact an owner'; end if;
  if v_student_verification = 'unverified' then
    raise exception 'Student verification must be at least provisional before contacting an owner';
  end if;

  select lu.is_active, lu.available_inventory, lu.property_id, p.publication_status
    into v_unit_active, v_unit_available, v_property_id, v_property_status
  from public.listing_units lu
  join public.properties p on p.id = lu.property_id
  where lu.id = p_listing_unit_id;
  if not found or not v_unit_active or v_unit_available < 1 or v_property_status <> 'published' then
    raise exception 'This listing is not currently available for inquiries';
  end if;
  if private.owns_property(v_property_id) then
    raise exception 'Owners cannot inquire about their own listing';
  end if;

  -- Initial configurable-by-migration cap: 10 inquiries per user per India-local day.
  -- Serialize per-user daily count checks to prevent concurrent bypass.
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));
  select count(*) into v_count from public.contact_inquiries
   where student_id = v_uid
     and created_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata');
  if v_count >= 10 then raise exception 'Daily inquiry limit reached'; end if;
  if p_contact_sharing_consent and v_phone is null then
    raise exception 'A verified phone number is required when consenting to share contact details';
  end if;

  insert into public.contact_inquiries (
    student_id, listing_unit_id, message, contact_sharing_consent,
    student_name_snapshot, student_phone_snapshot
  ) values (
    v_uid, p_listing_unit_id, nullif(trim(p_message), ''), p_contact_sharing_consent,
    coalesce(nullif(trim(v_name), ''), 'Student'),
    case when p_contact_sharing_consent then v_phone else null end
  ) returning id into v_inquiry_id;

  return v_inquiry_id;
end;
$$;

-- Phone profile fields are synchronized from Supabase Auth, not editable by clients.
create or replace function private.sync_auth_phone_to_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.phone is distinct from old.phone or new.phone_confirmed_at is distinct from old.phone_confirmed_at then
    update public.profiles
      set phone = new.phone, phone_verified_at = new.phone_confirmed_at
      where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_phone_updated
 after update of phone, phone_confirmed_at on auth.users
 for each row execute function private.sync_auth_phone_to_profile();

create or replace function private.guard_contact_inquiry_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
    or new.student_id is distinct from old.student_id
    or new.listing_unit_id is distinct from old.listing_unit_id
    or new.message is distinct from old.message
    or new.contact_sharing_consent is distinct from old.contact_sharing_consent
    or new.student_name_snapshot is distinct from old.student_name_snapshot
    or new.student_phone_snapshot is distinct from old.student_phone_snapshot
    or new.created_at is distinct from old.created_at then
    raise exception 'Inquiry identity, message and contact snapshots are immutable';
  end if;

  if auth.uid() = old.student_id and not private.is_admin() then
    if old.status not in ('new', 'seen') or new.status <> 'withdrawn' then
      raise exception 'Students may withdraw only an open inquiry';
    end if;
  elsif private.owns_property((select lu.property_id from public.listing_units lu where lu.id = old.listing_unit_id)) then
    if new.status not in ('seen', 'responded', 'closed') then
      raise exception 'Owners may mark an inquiry seen, responded or closed';
    end if;
  elsif not private.is_admin() then
    raise exception 'Not authorized to update this inquiry';
  end if;
  return new;
end;
$$;

create trigger contact_inquiries_guard_update
before update on public.contact_inquiries
for each row execute function private.guard_contact_inquiry_update();

-- -----------------------------------------------------------------------------
-- PUBLIC-SAFE VIEWS
-- -----------------------------------------------------------------------------
create or replace view public.public_properties
with (security_invoker = true)
as
select
  p.id, p.property_type, p.title, p.description, p.locality, p.city, p.state,
  p.postal_code, p.public_landmark, p.approximate_latitude, p.approximate_longitude,
  p.created_at, p.published_at
from public.properties p
where p.publication_status = 'published' and p.is_active;

create or replace view public.public_listing_units
with (security_invoker = true)
as
select
  lu.id, lu.property_id, lu.label, lu.description, lu.rental_basis,
  lu.base_rent_inr, lu.expected_occupants, lu.room_sharing_size,
  lu.sleeping_arrangement, lu.people_per_bed,
  lu.total_inventory,
  lu.available_inventory, lu.gender_policy, lu.notice_period_days, lu.lock_in_months,
  lu.food_policy, lu.wifi_policy, lu.water_policy, lu.cleaning_policy,
  lu.security_policy, lu.furnishing_status, lu.electricity_policy,
  lu.electricity_rate_per_unit_inr, lu.included_electricity_units, lu.electricity_payer,
  lu.has_ac, lu.ac_billing_policy, lu.availability_confirmed_at,
  lu.mandatory_monthly_min_inr, lu.mandatory_monthly_max_inr,
  lu.estimated_per_person_monthly_min_inr, lu.estimated_per_person_monthly_max_inr,
  lu.refundable_deposit_min_inr, lu.refundable_deposit_max_inr,
  lu.non_refundable_upfront_min_inr, lu.non_refundable_upfront_max_inr,
  lu.mandatory_move_in_cash_min_inr, lu.mandatory_move_in_cash_max_inr,
  lu.has_unknown_mandatory_monthly_cost, lu.has_unknown_mandatory_move_in_cost
from public.listing_units lu
join public.properties p on p.id = lu.property_id
where p.publication_status = 'published' and p.is_active and lu.is_active
  and private.is_listing_unit_publicly_visible(lu.id);

-- -----------------------------------------------------------------------------
-- RLS ENABLEMENT
-- -----------------------------------------------------------------------------
alter table public.institutions enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.properties enable row level security;
alter table public.property_private_details enable row level security;
alter table public.listing_units enable row level security;
alter table public.property_photos enable row level security;
alter table public.amenities enable row level security;
alter table public.property_amenities enable row level security;
alter table public.meal_plans enable row level security;
alter table public.charge_items enable row level security;
alter table public.contact_inquiries enable row level security;

-- -----------------------------------------------------------------------------
-- RLS POLICIES
-- -----------------------------------------------------------------------------
create policy institutions_read_active on public.institutions
for select to anon, authenticated using (is_active or private.is_admin());
create policy institutions_admin_manage on public.institutions
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy profiles_self_read on public.profiles
for select to authenticated using (id = (select auth.uid()));
create policy profiles_self_update on public.profiles
for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy user_roles_self_or_admin_read on public.user_roles
for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy user_roles_admin_manage on public.user_roles
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy properties_public_or_owner_or_admin_read on public.properties
for select to anon, authenticated
using (publication_status = 'published' and is_active or private.owns_property(id) or private.is_admin());
create policy properties_owner_insert_draft on public.properties
for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and publication_status = 'draft'
  and private.is_owner()
);
create policy properties_owner_or_admin_update on public.properties
for update to authenticated
using (private.owns_property(id) or private.is_admin())
with check (private.owns_property(id) or private.is_admin());

create policy property_private_owner_admin_read on public.property_private_details
for select to authenticated
using (
  private.owns_property(property_id)
  or private.is_admin()
  or (
    exists (select 1 from public.properties p where p.id = property_id and p.private_details_release_after_inquiry and p.publication_status = 'published')
    and private.has_inquiry_for_property(property_id)
  )
);
create policy property_private_owner_admin_insert on public.property_private_details
for insert to authenticated
with check (
  private.owns_property(property_id)
  or private.is_admin()
);
create policy property_private_owner_admin_update on public.property_private_details
for update to authenticated
using (
  private.owns_property(property_id)
  or private.is_admin()
)
with check (
  private.owns_property(property_id)
  or private.is_admin()
);

create policy listing_units_public_or_owner_admin_read on public.listing_units
for select to anon, authenticated
using (
  private.is_listing_unit_publicly_visible(id)
  or private.owns_property(property_id)
  or private.is_admin()
);
create policy listing_units_owner_insert on public.listing_units
for insert to authenticated
with check (
  private.owns_property(property_id)
  and private.is_owner()
  and exists (select 1 from public.properties p where p.id = property_id and p.publication_status in ('draft', 'rejected', 'pending_review'))
);
create policy listing_units_owner_update on public.listing_units
for update to authenticated
using (private.owns_property(property_id) or private.is_admin())
with check (private.owns_property(property_id) or private.is_admin());

create policy property_photos_public_or_owner_admin_read on public.property_photos
for select to anon, authenticated
using (
  (bucket_id = 'property-photos' and status = 'approved'
    and exists (select 1 from public.properties p where p.id = property_id and p.publication_status = 'published' and p.is_active))
  or private.owns_property(property_id)
  or private.is_admin()
);
create policy property_photos_owner_insert on public.property_photos
for insert to authenticated
with check (private.owns_property(property_id));
create policy property_photos_owner_update on public.property_photos
for update to authenticated
using (private.owns_property(property_id) or private.is_admin())
with check (private.owns_property(property_id) or private.is_admin());

create policy amenities_read_active on public.amenities
for select to anon, authenticated using (is_active or private.is_admin());
create policy amenities_admin_manage on public.amenities
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy property_amenities_public_or_owner_read on public.property_amenities
for select to anon, authenticated
using (
  exists (select 1 from public.properties p where p.id = property_id and p.publication_status = 'published' and p.is_active)
  or private.owns_property(property_id)
  or private.is_admin()
);
create policy property_amenities_owner_manage on public.property_amenities
for all to authenticated
using (private.owns_property(property_id) or private.is_admin())
with check (private.owns_property(property_id) or private.is_admin());

create policy meal_plans_public_or_owner_read on public.meal_plans
for select to anon, authenticated
using (
  (is_active and private.is_listing_unit_publicly_visible(listing_unit_id))
  or exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id))
  or private.is_admin()
);
create policy meal_plans_owner_manage on public.meal_plans
for all to authenticated
using (exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id)) or private.is_admin())
with check (exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id)) or private.is_admin());

create policy charge_items_public_or_owner_read on public.charge_items
for select to anon, authenticated
using (
  (is_active and private.is_listing_unit_publicly_visible(listing_unit_id))
  or exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id))
  or private.is_admin()
);
create policy charge_items_owner_manage on public.charge_items
for all to authenticated
using (exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id)) or private.is_admin())
with check (exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id)) or private.is_admin());

create policy inquiries_student_or_listing_owner_read on public.contact_inquiries
for select to authenticated
using (
  student_id = (select auth.uid())
  or exists (
    select 1 from public.listing_units lu
    join public.properties p on p.id = lu.property_id
    where lu.id = listing_unit_id and private.owns_property(lu.property_id)
  )
  or private.is_admin()
);
create policy inquiries_student_withdraw on public.contact_inquiries
for update to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()) and status = 'withdrawn');
create policy inquiries_owner_status_update on public.contact_inquiries
for update to authenticated
using (
  exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id))
)
with check (
  exists (select 1 from public.listing_units lu where lu.id = listing_unit_id and private.owns_property(lu.property_id))
);

create policy inquiries_admin_status_update on public.contact_inquiries
for update to authenticated
using (private.is_admin())
with check (private.is_admin());

-- -----------------------------------------------------------------------------
-- GRANTS / FUNCTION EXECUTION
-- -----------------------------------------------------------------------------
-- Remove permissive default grants before adding the minimum required privileges.
-- Authenticated clients also lack direct SELECT on properties.owner_id; ownership is
-- enforced through private.owns_property() and is not a public API field.
revoke all on table
  public.institutions, public.profiles, public.user_roles, public.properties,
  public.property_private_details, public.listing_units, public.property_photos,
  public.amenities, public.property_amenities, public.meal_plans,
  public.charge_items, public.contact_inquiries
from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.owns_property(uuid) to anon, authenticated;
grant execute on function private.is_listing_unit_publicly_visible(uuid) to anon, authenticated;
grant execute on function private.has_inquiry_for_property(uuid) to authenticated;

grant select on public.institutions to anon, authenticated;
grant insert, update, delete on public.institutions to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, institution_id) on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant insert, update, delete on public.user_roles to authenticated;
grant insert, update on public.properties to authenticated;
grant select (id, property_type, rental_mode, title, description, locality, city, state,
              postal_code, public_landmark, approximate_latitude, approximate_longitude,
              private_details_release_after_inquiry, publication_status, submitted_at, published_at,
              is_active, created_at, updated_at)
  on public.properties to authenticated;
grant select (id, property_type, title, description, locality, city, state, postal_code,
               public_landmark, approximate_latitude, approximate_longitude,
               publication_status, is_active, created_at, published_at)
  on public.properties to anon;
grant select, insert, update on public.property_private_details to authenticated;
grant select, insert, update on public.listing_units to authenticated;
grant select (id, property_id, label, description, rental_basis, base_rent_inr,
              expected_occupants, room_sharing_size, sleeping_arrangement, people_per_bed,
              total_inventory, occupied_inventory, available_inventory, gender_policy,
              notice_period_days, lock_in_months, food_policy, wifi_policy, water_policy,
              cleaning_policy, security_policy, furnishing_status, electricity_policy,
              electricity_rate_per_unit_inr, included_electricity_units, electricity_payer,
              has_ac, ac_billing_policy, availability_confirmed_at, is_active,
              mandatory_monthly_min_inr, mandatory_monthly_max_inr,
              estimated_per_person_monthly_min_inr, estimated_per_person_monthly_max_inr,
              refundable_deposit_min_inr, refundable_deposit_max_inr,
              non_refundable_upfront_min_inr, non_refundable_upfront_max_inr,
              mandatory_move_in_cash_min_inr, mandatory_move_in_cash_max_inr,
              has_unknown_mandatory_monthly_cost, has_unknown_mandatory_move_in_cost,
              created_at, updated_at)
  on public.listing_units to anon;
grant select, insert, update on public.property_photos to authenticated;
grant select on public.property_photos to anon;
grant select on public.amenities to anon, authenticated;
grant insert, update, delete on public.amenities to authenticated;
grant select, insert, delete on public.property_amenities to authenticated;
grant select on public.property_amenities to anon;
grant select, insert, update on public.meal_plans to authenticated;
grant select on public.meal_plans to anon;
grant select, insert, update on public.charge_items to authenticated;
grant select on public.charge_items to anon;
grant select (id, listing_unit_id, message, contact_sharing_consent, student_name_snapshot, student_phone_snapshot, status, created_at, updated_at) on public.contact_inquiries to authenticated;
grant update (status) on public.contact_inquiries to authenticated;

grant select on public.public_properties to anon, authenticated;
grant select on public.public_listing_units to anon, authenticated;

revoke all on function public.request_owner_role() from public, anon;
grant execute on function public.request_owner_role() to authenticated;
revoke all on function public.submit_property_for_review(uuid) from public, anon;
grant execute on function public.submit_property_for_review(uuid) to authenticated;
revoke all on function public.create_contact_inquiry(uuid, text, boolean) from public, anon;
grant execute on function public.create_contact_inquiry(uuid, text, boolean) to authenticated;

-- -----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKETS
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('draft-property-photos', 'draft-property-photos', false, 10485760, array['image/jpeg','image/png','image/webp']),
  ('property-photos', 'property-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Owners upload only to the private draft bucket. A trusted server-side approval
-- operation copies approved files to the public bucket after moderation.
create policy draft_property_photos_owner_read on storage.objects
for select to authenticated
using (
  (
    bucket_id = 'draft-property-photos'
    and name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$'
    and exists (
      select 1 from public.properties p
      where p.id::text = (storage.foldername(name))[1]
        and private.owns_property(p.id)
    )
  )
  or (bucket_id = 'draft-property-photos' and private.is_admin())
);
create policy draft_property_photos_owner_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'draft-property-photos'
  and name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$'
  and exists (
    select 1 from public.properties p
    where p.id::text = (storage.foldername(name))[1]
      and private.owns_property(p.id)
  )
);
create policy draft_property_photos_owner_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'draft-property-photos'
  and name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$'
  and exists (
    select 1 from public.properties p
    where p.id::text = (storage.foldername(name))[1]
      and private.owns_property(p.id)
  )
);

commit;
