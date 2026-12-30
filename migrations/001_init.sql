create table if not exists messages (
  id bigserial primary key,
  sender text not null,
  relationship text not null,
  content text not null,
  font text not null,
  color text not null,
  avatar text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx on messages (created_at desc);

create table if not exists reactions (
  emoji text primary key,
  count integer not null default 0
);

insert into reactions (emoji, count) values
  ('❤️', 0),
  ('🎉', 0),
  ('🥹', 0),
  ('😂', 0),
  ('👍', 0)
on conflict (emoji) do nothing;
