-- Mission X public launch workflows.
-- Adds student verification, owner listing creation and moderator-only publication.
-- No sample or fabricated users/listings are inserted.

begin;

-- Initial supported campus choices for the Kolkata pilot. Extend this directory
-- through a reviewed admin process as Mission X expands to other cities.
insert into public.institutions (name, slug, city, state)
values
  ('University of Engineering and Management, Kolkata', 'uem-kolkata', 'Kolkata', 'West Bengal'),
  ('Maulana Abul Kalam Azad University of Technology — Salt Lake City Campus', 'makaut-salt-lake', 'Kolkata', 'West Bengal'),
  ('Techno India University, Kolkata', 'techno-india-university-kolkata', 'Kolkata', 'West Bengal'),
  ('Amity University, Kolkata', 'amity-university-kolkata', 'Kolkata', 'West Bengal'),
  ('JIS University, Kolkata', 'jis-university-kolkata', 'Kolkata', 'West Bengal'),
  ('Techno International New Town', 'techno-international-new-town', 'Kolkata', 'West Bengal')
on conflict (slug) do update set
  name = excluded.name,
  city = excluded.city,
  state = excluded.state,
  is_active = true;

create table public.student_verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  applicant_name_snapshot text not null default 'Student',
  institution_id uuid not null references public.institutions(id) on delete restrict,
  proof_object_path text not null unique,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewer_id uuid references public.profiles(id) on delete set null,
  constraint student_verification_review_state_ck check (
    (status = 'pending_review' and reviewed_at is null and reviewer_id is null)
    or (status <> 'pending_review' and reviewed_at is not null and reviewer_id is not null)
  ),
  constraint student_verification_path_ck check (
    proof_object_path ~*
      ('^' || user_id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|pdf)$')
  )
);

create unique index student_verification_one_pending_per_user_idx
  on public.student_verification_requests(user_id)
  where status = 'pending_review';

create index student_verification_review_queue_idx
  on public.student_verification_requests(submitted_at)
  where status = 'pending_review';

alter table public.student_verification_requests enable row level security;

revoke all on public.student_verification_requests from public, anon, authenticated;
grant select (id, user_id, applicant_name_snapshot, institution_id, proof_object_path, status, submitted_at, reviewed_at)
  on public.student_verification_requests to authenticated;
grant insert (user_id, institution_id, proof_object_path)
  on public.student_verification_requests to authenticated;

create policy student_verification_read_own_or_admin
  on public.student_verification_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create policy student_verification_submit_own
  on public.student_verification_requests
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending_review'
    and reviewed_at is null
    and reviewer_id is null
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-verification-proofs',
  'student-verification-proofs',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy student_proofs_owner_or_admin_read
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'student-verification-proofs'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin()
    )
  );

create policy student_proofs_owner_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'student-verification-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~*
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|pdf)$'
  );

create or replace function private.guard_student_verification_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select coalesce(nullif(trim(p.display_name), ''), 'Student')
    into new.applicant_name_snapshot
  from public.profiles p
  where p.id = new.user_id;

  if not exists (
    select 1 from public.institutions i
    where i.id = new.institution_id and i.is_active
  ) then
    raise exception 'Choose an active institution';
  end if;

  if not exists (
    select 1 from storage.objects o
    where o.bucket_id = 'student-verification-proofs'
      and o.name = new.proof_object_path
  ) then
    raise exception 'Upload the verification document before submitting';
  end if;

  return new;
end;
$$;

create trigger student_verification_request_guard
before insert on public.student_verification_requests
for each row execute function private.guard_student_verification_request();

create or replace function public.review_student_verification(
  p_request_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.student_verification_requests%rowtype;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid verification decision';
  end if;

  select * into v_request
  from public.student_verification_requests
  where id = p_request_id
  for update;

  if not found or v_request.status <> 'pending_review' then
    raise exception 'This verification request is no longer pending';
  end if;

  update public.student_verification_requests
  set status = p_decision,
      reviewed_at = now(),
      reviewer_id = auth.uid()
  where id = p_request_id;

  update public.profiles
  set verification_status =
    case when p_decision = 'approved' then 'provisional'::public.student_verification_status
         else 'unverified'::public.student_verification_status
    end
  where id = v_request.user_id;
end;
$$;

revoke all on function public.review_student_verification(uuid, text) from public, anon;
grant execute on function public.review_student_verification(uuid, text) to authenticated;

-- Transactional draft creation prevents partial property/address/unit records.
create or replace function public.create_owner_listing_draft(
  p_property_type public.property_type,
  p_rental_mode public.rental_mode,
  p_title text,
  p_description text,
  p_locality text,
  p_city text,
  p_state text,
  p_postal_code text,
  p_public_landmark text,
  p_exact_street_address text,
  p_unit_label text,
  p_unit_description text,
  p_rental_basis public.rental_basis,
  p_base_rent_inr bigint,
  p_expected_occupants smallint,
  p_room_sharing_size smallint,
  p_total_inventory integer,
  p_gender_policy public.gender_policy,
  p_food_policy public.food_policy,
  p_has_ac boolean,
  p_wifi_policy public.service_policy,
  p_water_policy public.service_policy
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_email text;
  v_property_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if not private.is_owner() then
    raise exception 'Owner access is required';
  end if;

  select p.* into v_profile
  from public.profiles p
  where p.id = v_uid;

  select u.email into v_email
  from auth.users u
  where u.id = v_uid;

  if v_profile.id is null or v_profile.account_status <> 'active' then
    raise exception 'This account is not active';
  end if;

  if v_profile.phone_verified_at is null or nullif(trim(v_profile.phone), '') is null then
    raise exception 'Verify your phone number before creating a listing';
  end if;

  if length(trim(coalesce(p_title, ''))) not between 4 and 120
     or length(trim(coalesce(p_locality, ''))) not between 2 and 100
     or length(trim(coalesce(p_city, ''))) not between 2 and 80
     or length(trim(coalesce(p_state, ''))) not between 2 and 80
     or length(trim(coalesce(p_exact_street_address, ''))) not between 8 and 300
     or length(trim(coalesce(p_unit_label, ''))) not between 2 and 80 then
    raise exception 'Complete the required property and address fields';
  end if;

  if p_base_rent_inr < 0 or p_total_inventory < 1 or p_total_inventory > 100
     or p_expected_occupants < 1 or p_expected_occupants > 20 then
    raise exception 'Enter a valid rent, occupancy and available inventory';
  end if;

  if p_rental_basis = 'per_bed' and
     (p_expected_occupants <> 1 or p_room_sharing_size is null or p_room_sharing_size < 1) then
    raise exception 'Per-bed listings need one occupant per bed and a room-sharing size';
  end if;

  if p_rental_mode = 'entire_property' and
     (p_rental_basis <> 'entire_property' or p_total_inventory <> 1) then
    raise exception 'Entire-property rentals must use one entire-property rental option';
  end if;

  if p_rental_mode = 'sub_units' and p_rental_basis = 'entire_property' then
    raise exception 'Choose per-bed or per-room for a sub-unit rental';
  end if;

  insert into public.properties (
    owner_id, property_type, rental_mode, title, description, locality, city,
    state, postal_code, public_landmark, publication_status
  ) values (
    v_uid, p_property_type, p_rental_mode, trim(p_title),
    nullif(trim(coalesce(p_description, '')), ''),
    trim(p_locality), trim(p_city), trim(p_state),
    nullif(trim(coalesce(p_postal_code, '')), ''),
    nullif(trim(coalesce(p_public_landmark, '')), ''),
    'draft'
  )
  returning id into v_property_id;

  insert into public.property_private_details (
    property_id, exact_street_address, owner_contact_name,
    owner_contact_phone, owner_contact_email
  ) values (
    v_property_id, trim(p_exact_street_address),
    coalesce(nullif(trim(v_profile.display_name), ''), 'Property owner'),
    v_profile.phone, v_email
  );

  insert into public.listing_units (
    property_id, label, description, rental_basis, base_rent_inr,
    expected_occupants, room_sharing_size, total_inventory,
    gender_policy, food_policy, has_ac, wifi_policy, water_policy
  ) values (
    v_property_id, trim(p_unit_label),
    nullif(trim(coalesce(p_unit_description, '')), ''),
    p_rental_basis, p_base_rent_inr,
    p_expected_occupants, p_room_sharing_size, p_total_inventory,
    p_gender_policy, p_food_policy, p_has_ac, p_wifi_policy, p_water_policy
  );

  return v_property_id;
end;
$$;

revoke all on function public.create_owner_listing_draft(
  public.property_type, public.rental_mode, text, text, text, text, text,
  text, text, text, text, text, public.rental_basis, bigint, smallint,
  smallint, integer, public.gender_policy, public.food_policy, boolean,
  public.service_policy, public.service_policy
) from public, anon;

grant execute on function public.create_owner_listing_draft(
  public.property_type, public.rental_mode, text, text, text, text, text,
  text, text, text, text, text, public.rental_basis, bigint, smallint,
  smallint, integer, public.gender_policy, public.food_policy, boolean,
  public.service_policy, public.service_policy
) to authenticated;

-- Moderation can copy only from the private draft bucket into the public bucket.
create policy draft_property_photos_admin_delete
  on storage.objects
  for delete to authenticated
  using (bucket_id = 'draft-property-photos' and private.is_admin());

create policy public_property_photos_admin_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'property-photos'
    and private.is_admin()
    and name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$'
  );

create policy public_property_photos_admin_delete
  on storage.objects
  for delete to authenticated
  using (bucket_id = 'property-photos' and private.is_admin());

create or replace function public.review_property_listing(
  p_property_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_photo_count integer;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid listing decision';
  end if;

  if p_decision = 'approved' then
    select count(*) into v_photo_count
    from public.property_photos
    where property_id = p_property_id
      and bucket_id = 'property-photos'
      and status = 'approved';

    if v_photo_count < 1 then
      raise exception 'Approve at least one genuine property photograph before publication';
    end if;
  end if;

  update public.properties
  set publication_status = case when p_decision = 'approved'
        then 'published'::public.publication_status
        else 'rejected'::public.publication_status end,
      published_at = case when p_decision = 'approved' then now() else null end
  where id = p_property_id
    and publication_status = 'pending_review';

  if not found then
    raise exception 'This listing is not waiting for review';
  end if;
end;
$$;

revoke all on function public.review_property_listing(uuid, text) from public, anon;
grant execute on function public.review_property_listing(uuid, text) to authenticated;


-- Keep the photo moderation boundary in the database, not only in the UI.
drop policy if exists property_photos_owner_insert on public.property_photos;
create policy property_photos_owner_insert
  on public.property_photos
  for insert to authenticated
  with check (
    private.owns_property(property_id)
    and bucket_id = 'draft-property-photos'
    and status = 'draft'
  );

create or replace function private.guard_property_photo_moderation_update()
returns trigger
language plpgsql
set search_path = ''
as $
begin
  if private.is_admin() then
    return new;
  end if;

  if new.property_id is distinct from old.property_id
     or new.bucket_id is distinct from old.bucket_id
     or new.storage_path is distinct from old.storage_path
     or new.status is distinct from old.status then
    raise exception 'Only administrators can change photo storage or moderation status';
  end if;

  return new;
end;
$;

create trigger property_photo_moderation_guard
before update on public.property_photos
for each row execute function private.guard_property_photo_moderation_update();

-- Owners can triage their own enquiries, but cannot withdraw or reopen them.
drop policy if exists inquiries_owner_status_update on public.contact_inquiries;
create policy inquiries_owner_status_update
  on public.contact_inquiries
  for update to authenticated
  using (
    exists (
      select 1 from public.listing_units lu
      join public.properties p on p.id = lu.property_id
      where lu.id = listing_unit_id and private.owns_property(lu.property_id)
    )
  )
  with check (
    status in ('seen', 'responded', 'closed')
    and exists (
      select 1 from public.listing_units lu
      join public.properties p on p.id = lu.property_id
      where lu.id = listing_unit_id and private.owns_property(lu.property_id)
    )
  );


-- Property records are created and moved through review only by the guarded
-- SECURITY DEFINER workflows. Direct table writes could otherwise alter
-- publication_status even when the UI does not expose that field.
revoke insert, update on public.properties from authenticated;
drop policy if exists properties_owner_insert_draft on public.properties;
drop policy if exists properties_owner_or_admin_update on public.properties;

commit;
