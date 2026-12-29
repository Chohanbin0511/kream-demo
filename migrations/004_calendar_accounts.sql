create table if not exists calendar_accounts (
  id text primary key,
  created_at timestamptz not null default now()
);

insert into calendar_accounts (id)
values ('chb0511')
on conflict (id) do nothing;

update family_members
set owner_sub = 'chb0511'
where owner_sub = 'family';

update family_events
set owner_sub = 'chb0511'
where owner_sub = 'family';

alter table auth_sessions
add column owner_id text;

create index if not exists auth_sessions_owner_id_idx
  on auth_sessions (owner_id);
