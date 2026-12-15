-- joymee.uz importeri uchun: qaysi tashqi e'lon qaysi listing'ga tushganini eslab qoladi, shunda takroran olinmaydi.
create table joymee_listings (
  joymee_id bigint primary key,
  listing_id bigint not null references listings(id) on delete cascade,
  imported_at timestamptz not null default now()
);
