create table if not exists app_auth (
  id text primary key,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists auth_sessions (
  token_hash text primary key,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists auth_sessions_expires_at_idx
  on auth_sessions (expires_at);

create table if not exists auth_login_attempts (
  id text primary key,
  attempted_at timestamptz not null default now(),
  succeeded boolean not null
);

create index if not exists auth_login_attempts_attempted_at_idx
  on auth_login_attempts (attempted_at);
