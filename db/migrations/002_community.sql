-- Users (sign-in columns come with the accounts step), ideas and their public discussion.

create table users (
  id            serial primary key,
  display_name  text not null,
  created_at    timestamptz not null default now()
);

create table ideas (
  id            serial primary key,
  slug          text not null unique,
  kind          text not null check (kind in ('strategy', 'robot', 'statement', 'other')),
  author_id     int  not null references users(id),
  title         text not null,
  question      text not null default '',
  public_intro  text not null default '',
  status        text not null default 'pending' check (status in ('pending', 'need_info', 'published', 'closed')),
  published_at  timestamptz,
  created_at    timestamptz not null default now()
);

create table idea_comments (
  id          serial primary key,
  idea_id     int  not null references ideas(id) on delete cascade,
  user_id     int  not null references users(id),
  parent_id   int  references idea_comments(id) on delete cascade,
  body        text not null,
  created_at  timestamptz not null default now()
);

create index idea_comments_week_idx on idea_comments (idea_id, created_at);
