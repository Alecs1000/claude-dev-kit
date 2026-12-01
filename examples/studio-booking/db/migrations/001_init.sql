-- Core schema: studios own rooms, customers book rooms, bookings are paid.
create table studios (
  id serial primary key,
  slug text unique not null,
  name text not null,
  city text not null
);

create table rooms (
  id serial primary key,
  studio_id int not null references studios(id),
  name text not null,
  hourly_rate_cents int not null,
  capacity int not null
);

create table customers (
  id serial primary key,
  email text unique not null,
  full_name text not null
);

create table bookings (
  id serial primary key,
  room_id int not null references rooms(id),
  customer_id int not null references customers(id),
  starts_at timestamptz not null,
  hours int not null,
  status text not null default 'pending'
);

create table payments (
  id serial primary key,
  booking_id int not null,
  amount_cents int not null,
  paid_at timestamptz,
  foreign key (booking_id) references bookings(id)
);
