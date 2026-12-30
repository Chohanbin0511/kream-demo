alter table messages
add column if not exists owner_id text;

update messages
set owner_id = 'chb0511'
where owner_id is null or owner_id = '';

alter table messages
alter column owner_id set not null;

create index if not exists messages_owner_id_created_at_idx
  on messages (owner_id, created_at desc);

create table if not exists paper_reactions (
  owner_id text not null,
  emoji text not null,
  count integer not null default 0,
  primary key (owner_id, emoji)
);

insert into paper_reactions (owner_id, emoji, count)
select 'chb0511', emoji, count
from reactions
on conflict (owner_id, emoji) do nothing;
