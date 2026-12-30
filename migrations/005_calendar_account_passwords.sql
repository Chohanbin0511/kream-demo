alter table calendar_accounts
add column if not exists password_hash text;

update calendar_accounts as accounts
set password_hash = auth.password_hash
from app_auth as auth
where auth.id = 'family'
  and (accounts.password_hash is null or accounts.password_hash = '');
