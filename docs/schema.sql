-- Patient requests from the website. Applied by `npm run db:setup`; safe to run again.
create table if not exists patient_requests (
  id             bigint generated always as identity primary key,
  reference      text        not null unique,
  received_at    timestamptz not null default now(),
  kind           text        not null check (kind in ('appointment', 'quick', 'contact')),
  status         text        not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'closed', 'spam')),
  name           text        not null check (char_length(name) <= 80),
  mobile         text        not null check (mobile ~ '^[6-9][0-9]{9}$'),
  age            smallint    check (age between 0 and 120),
  gender         text,
  service        text,
  preferred_date date,
  preferred_time text,
  language       text,
  message        text        check (char_length(message) <= 1000),
  consent_at     timestamptz not null
);
create index if not exists patient_requests_open on patient_requests (received_at desc) where status = 'new';
create index if not exists patient_requests_mobile on patient_requests (mobile, received_at desc);

-- On Supabase this keeps the table closed to its public web API. The website connects as the owner.
alter table patient_requests enable row level security;
