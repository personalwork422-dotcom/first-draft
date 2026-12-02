-- Northstar first-draft lockdown foundation.
-- This migration intentionally stores security telemetry separately from answer content.
create table if not exists public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_key text not null,
  security_mode text not null default 'standard' check (security_mode in ('standard','strict')),
  status text not null default 'ready' check (status in ('ready','in_progress','submitted','expired','disconnected')),
  started_at timestamptz,
  ended_at timestamptz,
  environment jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists exam_sessions_user_created_idx on public.exam_sessions(user_id, created_at desc);

create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.exam_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  severity text not null default 'info' check (severity in ('info','warning','critical')),
  occurred_at timestamptz not null default now(),
  details jsonb not null default '{}'::jsonb
);
create index if not exists security_events_session_time_idx on public.security_events(session_id, occurred_at desc);
create index if not exists security_events_user_time_idx on public.security_events(user_id, occurred_at desc);

alter table public.exam_sessions enable row level security;
alter table public.security_events enable row level security;

create policy "Students can read their own exam sessions"
  on public.exam_sessions for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Students can create their own exam sessions"
  on public.exam_sessions for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Students can update their own exam sessions"
  on public.exam_sessions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students can read their own security events"
  on public.security_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Students can record their own security events"
  on public.security_events for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.exam_sessions s
      where s.id = session_id and s.user_id = (select auth.uid())
    )
  );

-- No anonymous access is granted. Admin/teacher access will be added with trusted
-- app_metadata-backed roles and explicit staff policies in a later migration.
