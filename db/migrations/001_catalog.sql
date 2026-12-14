-- Catalogs, subgroups, products and site settings.

create table catalogs (
  id        text primary key,            -- robots | indicators | tools
  title     text not null,
  noun      text not null,               -- singular word used in counts
  intro     text not null default '',
  position  int  not null
);

create table subgroups (
  id          serial primary key,
  catalog_id  text not null references catalogs(id),
  slug        text not null,
  title       text not null,
  position    int  not null,
  unique (catalog_id, slug)
);

create table products (
  id             serial primary key,
  slug           text not null unique,
  catalog_id     text not null references catalogs(id),
  name           text not null,
  feature        text not null,                       -- short line shown in lists
  description    text not null default '',
  platform       text not null default 'متاتریدر ۵ (MT5)',
  price_usdt     numeric(12,2) not null default 0 check (price_usdt >= 0),   -- 0 = free
  trial_enabled  boolean not null default false,
  full_auto      boolean not null default false,
  tech_score     numeric(6,2),
  tech_rank      int unique check (tech_rank between 1 and 100),
  chart_kind     text not null default 'trend',
  chart_seed     int  not null default 1,
  rating_avg     numeric(3,2) not null default 0,     -- kept up to date by reviews
  rating_count   int  not null default 0,
  sales_count    int  not null default 0,             -- kept up to date by paid orders
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  -- only fully automatic robots may hold a technical rank
  constraint rank_needs_full_auto check (tech_rank is null or (full_auto and catalog_id = 'robots')),
  -- a free product has nothing to try before buying
  constraint free_has_no_trial check (price_usdt > 0 or not trial_enabled)
);

create index products_catalog_idx on products (catalog_id, published_at desc);

create table product_subgroups (
  product_id   int not null references products(id) on delete cascade,
  subgroup_id  int not null references subgroups(id) on delete cascade,
  primary key (product_id, subgroup_id)
);

create table product_features (
  product_id  int  not null references products(id) on delete cascade,
  position    int  not null,
  body        text not null,
  primary key (product_id, position)
);

create table settings (
  key         text primary key,
  value       text not null,
  updated_at  timestamptz not null default now()
);

insert into catalogs (id, title, noun, intro, position) values
  ('robots',     'ربات‌ها',     'ربات',     'ربات‌های تمام‌اتوماتیک، سیگنال‌دهنده و پراپ برای متاتریدر ۵', 1),
  ('indicators', 'اندیکاتورها', 'اندیکاتور', 'اندیکاتورهایی برای اجرا در متاتریدر ۵ (MT5)', 2),
  ('tools',      'ابزارها',     'ابزار',     'ابزارهای کمکی برای مدیریت معامله، شبیه‌سازی و ثبت عملکرد', 3);

insert into subgroups (catalog_id, slug, title, position) values
  ('robots', 'auto',   'ربات‌های تمام‌اتوماتیک', 1),
  ('robots', 'signal', 'ربات‌های سیگنال‌دهنده', 2),
  ('robots', 'prop',   'ربات‌های پراپ پاس‌کن', 3),
  ('indicators', 'tradingview', 'محبوب تریدینگ‌ویو برای متاتریدر ۵', 1),
  ('indicators', 'signal',      'اندیکاتورهای سیگنال‌دهنده', 2),
  ('indicators', 'styles',      'سبک‌های معاملاتی مختلف', 3),
  ('tools', 'assistant', 'دستیار ترید', 1),
  ('tools', 'display',   'نمایشی و شبیه‌ساز', 2),
  ('tools', 'margin',    'آنتی مارجین کال', 3),
  ('tools', 'logger',    'لاگ‌نویس', 4),
  ('tools', 'position',  'مدیریت پوزیشن و ریسک', 5),
  ('tools', 'telegram',  'متصل به تلگرام', 6);
