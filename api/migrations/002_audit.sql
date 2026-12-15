alter table articles add column updated_at timestamptz not null default now();
alter table ledger add column admin_id bigint references users(id) on delete set null; -- qo'lda tuzatishni qaysi admin qilgan
create index on listing_photos(url); -- surat boshqa e'londa ham ishlatilganini tekshirish uchun
