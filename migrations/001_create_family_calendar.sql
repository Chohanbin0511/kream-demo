create table if not exists family_members (
  id text primary key,
  owner_sub text not null,
  stage text not null default 'production',
  name text not null,
  kind text not null,
  birth_year integer not null,
  birth_month integer not null,
  birth_day integer not null,
  calendar_type text not null,
  is_leap_month boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists family_members_owner_stage_idx
  on family_members (owner_sub, stage);

create table if not exists family_events (
  id text primary key,
  owner_sub text not null,
  stage text not null default 'production',
  title text not null,
  event_year integer,
  event_month integer not null,
  event_day integer not null,
  calendar_type text not null,
  is_leap_month boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists family_events_owner_stage_idx
  on family_events (owner_sub, stage);
