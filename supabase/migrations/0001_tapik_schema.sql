-- Tapik schema + RLS. Run once.
drop table if exists safety_alerts, safety_checkins, safety_users cascade;

create extension if not exists pgcrypto with schema extensions;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  deadline time not null,
  timezone text not null default 'Asia/Manila',
  locale text not null default 'en' check (locale in ('en','tl')),
  busy boolean not null default false,
  busy_changed_at timestamptz,
  deadline_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  tier smallint not null check (tier in (1,2)),
  name text not null,
  email text not null,
  opted_out boolean not null default false,
  opt_out_token text unique not null default encode(extensions.gen_random_bytes(18),'hex'),
  introduced_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, tier)
);

create table checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  at timestamptz not null default now()
);
create index checkins_user_at_idx on checkins (user_id, at desc);

create table silences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  missed_deadline_at timestamptz not null,
  started_at timestamptz not null default now(),
  resolved_at timestamptz
);
create unique index silences_one_open_idx on silences (user_id) where resolved_at is null;

create table alerts (
  id uuid primary key default gen_random_uuid(),
  silence_id uuid not null references silences on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('step1','step2','step3','followup')),
  day smallint not null default 0,
  recipient text not null check (recipient in ('user','c1','c2')),
  sent_at timestamptz,
  channel text not null default 'email',
  created_at timestamptz not null default now(),
  unique (silence_id, kind, day, recipient)
);

create table email_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('headsup','test','alert','safe')),
  created_at timestamptz not null default now()
);
create index email_log_user_created_idx on email_log (user_id, created_at);

create table optouts (
  user_id uuid not null references auth.users on delete cascade,
  email text not null,
  primary key (user_id, email)
);

alter table profiles enable row level security;
alter table contacts enable row level security;
alter table checkins enable row level security;
alter table silences enable row level security;
alter table alerts enable row level security;
alter table email_log enable row level security;
alter table optouts enable row level security; -- no client policies: service role only

create policy profiles_select on profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert on profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update on profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy contacts_select on contacts for select to authenticated using (user_id = (select auth.uid()));
create policy contacts_insert on contacts for insert to authenticated with check (user_id = (select auth.uid()));
create policy contacts_update on contacts for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy contacts_delete on contacts for delete to authenticated using (user_id = (select auth.uid()));

create policy checkins_select on checkins for select to authenticated using (user_id = (select auth.uid()));
create policy checkins_insert on checkins for insert to authenticated with check (user_id = (select auth.uid()));
create policy checkins_update on checkins for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy checkins_delete on checkins for delete to authenticated using (user_id = (select auth.uid()));

create policy silences_select on silences for select to authenticated using (user_id = (select auth.uid()));
create policy alerts_select on alerts for select to authenticated using (user_id = (select auth.uid()));
create policy email_log_select on email_log for select to authenticated using (user_id = (select auth.uid()));

-- opted_out / opt_out_token / introduced_at are written only by the service role.
revoke insert, update on public.contacts from anon, authenticated;
grant insert (user_id, tier, name, email), update (tier, name, email) on public.contacts to authenticated;
