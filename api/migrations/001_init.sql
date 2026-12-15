create extension if not exists pg_trgm;

create table regions (
  id int primary key, slug text not null unique,
  name_uz text not null, name_ru text not null, name_en text not null,
  lat double precision not null, lng double precision not null
);
create table districts (
  id int primary key, region_id int not null references regions(id), slug text not null,
  name_uz text not null, name_ru text not null, name_en text not null,
  lat double precision not null, lng double precision not null,
  unique (region_id, slug)
);

create table users (
  id bigint generated always as identity primary key,
  phone text not null unique check (phone ~ '^\+998[0-9]{9}$'),
  name text, avatar text, about text,
  role text not null default 'user' check (role in ('user','agent','admin')),
  locale text not null default 'uz' check (locale in ('uz','ru','en')),
  password_hash text, recovery_hash text,                 -- ikkinchi bosqich (2FA) paroli va tiklash kodi
  balance bigint not null default 0 check (balance >= 0), -- so'm
  verified_at timestamptz, blocked_at timestamptz,
  created_at timestamptz not null default now()
);
create table otps (
  phone text primary key, code_hash text not null, attempts int not null default 0,
  expires_at timestamptz not null, sent_at timestamptz not null default now()
);
create table sessions (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  token_hash text not null unique, user_agent text, ip text,
  created_at timestamptz not null default now(), last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index on sessions(user_id);

create table settings (key text primary key, value text not null, updated_at timestamptz not null default now());
insert into settings(key, value) values ('usd_rate', '12000'); -- 1 USD = so'm; har kuni cbu.uz dan yangilanadi

create table listings (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  deal text not null check (deal in ('sale','rent','daily')),
  type text not null check (type in ('apartment','house','land','commercial')),
  title text not null, description text not null default '',
  price bigint not null check (price > 0),
  currency text not null check (currency in ('uzs','usd')),
  area double precision check (area > 0), rooms int check (rooms between 1 and 50),
  floor int check (floor between -2 and 100), floors int check (floors between 1 and 100),
  condition text check (condition in ('needs','none','cosmetic','euro','designer','capital')),
  amenities text[] not null default '{}',
  mortgage boolean not null default false, by_owner boolean not null default true,
  region_id int not null references regions(id), district_id int references districts(id),
  address text, lat double precision, lng double precision,
  contact_phone text,                                     -- null bo'lsa, egasining raqami
  status text not null default 'pending' check (status in ('draft','pending','active','rejected','archived')),
  reject_reason text, views int not null default 0,
  published_at timestamptz, bumped_at timestamptz, expires_at timestamptz,
  vip_until timestamptz, top_until timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on listings(status, bumped_at desc);
create index on listings(user_id);
create index on listings(region_id, district_id) where status = 'active';
create index on listings using gin ((lower(title || ' ' || description || ' ' || coalesce(address,''))) gin_trgm_ops);

create table listing_photos (
  id bigint generated always as identity primary key,
  listing_id bigint not null references listings(id) on delete cascade,
  url text not null, position int not null
);
create index on listing_photos(listing_id, position);

create table favorites (
  user_id bigint not null references users(id) on delete cascade,
  listing_id bigint not null references listings(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, listing_id)
);
-- kim qaysi e'longa qiziqdi (raqamni ochdi / saqladi / yozdi)
create table interests (
  listing_id bigint not null references listings(id) on delete cascade,
  user_id bigint not null references users(id) on delete cascade,
  kind text not null check (kind in ('phone','favorite','message')),
  created_at timestamptz not null default now(), primary key (listing_id, user_id, kind)
);
create table saved_searches (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  name text not null, query jsonb not null, notify boolean not null default true,
  seen_at timestamptz not null default now(), notified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on saved_searches(user_id);

create table conversations (
  id bigint generated always as identity primary key,
  listing_id bigint references listings(id) on delete set null,
  buyer_id bigint not null references users(id) on delete cascade,
  seller_id bigint not null references users(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create index on conversations(buyer_id, seller_id, listing_id);
create index on conversations(seller_id);
create table messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references conversations(id) on delete cascade,
  sender_id bigint not null references users(id) on delete cascade,
  body text not null, created_at timestamptz not null default now(), read_at timestamptz
);
create index on messages(conversation_id, id);

create table notifications (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  type text not null, data jsonb not null default '{}',
  read_at timestamptz, created_at timestamptz not null default now()
);
create index on notifications(user_id, id desc);

create table reviews (
  id bigint generated always as identity primary key,
  seller_id bigint not null references users(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  rating int not null check (rating between 1 and 5), body text not null default '',
  created_at timestamptz not null default now(), unique (seller_id, author_id), check (seller_id <> author_id)
);
create table reports (
  id bigint generated always as identity primary key,
  listing_id bigint not null references listings(id) on delete cascade,
  user_id bigint references users(id) on delete set null,
  reason text not null, body text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table plans (
  code text primary key, name_uz text not null, name_ru text not null, name_en text not null,
  price bigint not null, days int not null, listing_limit int not null, vip_credits int not null, position int not null
);
create table subscriptions (
  user_id bigint primary key references users(id) on delete cascade,
  plan_code text not null references plans(code), expires_at timestamptz not null, vip_credits int not null default 0
);
create table promo_products (code text primary key check (code in ('vip','top','bump')), price bigint not null, days int);

-- To'lov tizimi bilan aloqa holati. Payme/Click qayta so'rov yuborishi mumkin, shuning uchun (provider, external_id) yagona.
create table payments (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete restrict,
  provider text not null check (provider in ('payme','click','test')),
  amount bigint not null check (amount > 0),              -- so'm
  state text not null default 'created' check (state in ('created','pending','paid','cancelled')),
  external_id text, external_time bigint,
  accepted_at timestamptz, paid_at timestamptz, cancelled_at timestamptz, cancel_reason int,
  created_at timestamptz not null default now(),
  unique (provider, external_id)
);
-- Pul daftari: balans o'zgarishining yagona manbasi, users.balance bilan bir tranzaksiyada yoziladi.
create table ledger (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete restrict,
  amount bigint not null check (amount <> 0),
  kind text not null check (kind in ('topup','promo','plan','donation','refund','adjust')),
  note text, payment_id bigint references payments(id), created_at timestamptz not null default now()
);
create index on ledger(user_id, id desc);
create unique index on ledger(payment_id, kind) where payment_id is not null; -- bir to'lov ikki marta hisobga tushmaydi

create table donations (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete restrict,
  name text, amount bigint not null check (amount > 0), created_at timestamptz not null default now()
);
create table verifications (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  kind text not null check (kind in ('person','agency')), files text[] not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')), note text,
  created_at timestamptz not null default now()
);
create unique index on verifications(user_id) where status = 'pending';

create table leads (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('mortgage','consultation','partnership','support')),
  user_id bigint references users(id) on delete set null,
  intent text check (intent in ('buy','sell','rent','lease')),
  property_type text check (property_type in ('apartment','house','land','commercial')),
  region_id int references regions(id), district_id int references districts(id),
  amount bigint, currency text not null default 'uzs' check (currency in ('uzs','usd')), down_payment int,
  name text not null, phone text not null, comment text,
  shared_until timestamptz,                               -- rozilik bo'lsa, rieltorlarga 30 kun ko'rinadi
  status text not null default 'new' check (status in ('new','in_progress','done','cancelled')),
  created_at timestamptz not null default now()
);
create table agent_clients (
  id bigint generated always as identity primary key,
  agent_id bigint not null references users(id) on delete cascade,
  name text not null, phone text not null,
  intent text not null check (intent in ('buy','sell','rent','lease')),
  budget bigint, currency text not null default 'usd' check (currency in ('uzs','usd')),
  status text not null default 'new' check (status in ('new','in_progress','done','cancelled')), note text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on agent_clients(agent_id);

create table articles (
  id bigint generated always as identity primary key, slug text not null unique,
  category text not null check (category in ('market','mortgage','documents','advice','newbuilds')),
  title_uz text not null, title_ru text not null, title_en text not null,
  summary_uz text not null, summary_ru text not null, summary_en text not null,
  body_uz text not null, body_ru text not null, body_en text not null,
  cover text, published_at timestamptz, created_at timestamptz not null default now()
);

insert into promo_products(code, price, days) values ('vip', 49000, 7), ('top', 25000, 7), ('bump', 7000, null);
insert into plans(code, name_uz, name_ru, name_en, price, days, listing_limit, vip_credits, position) values
  ('start',  'Boshlang''ich', 'Старт',     'Starter', 99000, 30, 20, 1, 1),
  ('pro',    'Rieltor',       'Риелтор',   'Agent',  249000, 30, 80, 4, 2),
  ('agency', 'Agentlik',      'Агентство', 'Agency', 690000, 30, 400, 15, 3);
