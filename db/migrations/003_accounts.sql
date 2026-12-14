-- Accounts: sign in with a one-time code sent to an email address or a mobile number.
-- Which of the two is offered is a site setting the admin can change.

alter table users
  add column email  text unique,
  add column mobile text unique,                    -- stored as +989xxxxxxxxx
  add column role   text not null default 'user' check (role in ('user', 'admin')),
  alter column display_name set default '';

create table login_codes (
  id           serial primary key,
  channel      text not null check (channel in ('email', 'mobile')),
  identifier   text not null,
  code_hash    text not null,                       -- never the code itself
  expires_at   timestamptz not null,
  attempts     int  not null default 0,
  consumed_at  timestamptz,
  ip           text,
  created_at   timestamptz not null default now()
);
create index login_codes_identifier_idx on login_codes (identifier, created_at desc);
create index login_codes_ip_idx on login_codes (ip, created_at desc);

create table sessions (
  token_hash    text primary key,                   -- sha-256 of the cookie value
  user_id       int  not null references users(id) on delete cascade,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  expires_at    timestamptz not null
);
create index sessions_user_idx on sessions (user_id);

insert into settings (key, value) values ('auth_email_enabled', 'true'), ('auth_mobile_enabled', 'true')
  on conflict (key) do nothing;
