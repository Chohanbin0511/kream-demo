create table if not exists app_crypto (
  id text primary key,
  wrapped_key text not null,
  created_at timestamptz not null default now()
);

alter table family_members
add column if not exists secret text;

alter table family_events
add column if not exists secret text;
