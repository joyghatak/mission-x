-- Mission X friends-first pilot feedback.
-- Authenticated testers may submit their own feedback; users cannot read others' feedback.
-- Do not store passwords, phone numbers or private accommodation details here.

begin;

create table public.pilot_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  overall_rating smallint not null check (overall_rating between 1 and 5),
  area text not null check (
    area in (
      'navigation',
      'sample_catalogue',
      'property_details',
      'search_and_filters',
      'account',
      'mobile_experience',
      'other'
    )
  ),
  would_recommend boolean not null,
  comments text not null check (length(trim(comments)) between 10 and 2000),
  created_at timestamptz not null default now()
);

create index pilot_feedback_created_idx on public.pilot_feedback(created_at desc);
create index pilot_feedback_user_created_idx on public.pilot_feedback(user_id, created_at desc);

alter table public.pilot_feedback enable row level security;
revoke all on table public.pilot_feedback from public, anon, authenticated;
grant select on table public.pilot_feedback to authenticated;
grant insert (user_id, overall_rating, area, would_recommend, comments)
  on table public.pilot_feedback to authenticated;

create policy pilot_feedback_insert_own
  on public.pilot_feedback
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy pilot_feedback_read_own
  on public.pilot_feedback
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy pilot_feedback_admin_read
  on public.pilot_feedback
  for select to authenticated
  using (private.is_admin());

commit;
