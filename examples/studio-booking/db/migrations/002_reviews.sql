-- Reviews: schema exists, but the app has no screens for it yet.
-- Try: /new-crud Review
create table reviews (
  id serial primary key,
  studio_id int not null references studios(id),
  customer_id int not null references customers(id),
  rating int not null check (rating between 1 and 5),
  body text
);
