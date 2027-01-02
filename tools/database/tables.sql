create schema if not exists :schema;

create table if not exists :schema.attempts (
  id uuid primary key,
  player uuid not null,
  course_version text not null,
  address text,
  started_at timestamptz not null default now(),
  star_arrivals jsonb not null default '{}',
  finished_at timestamptz,
  time_ms integer,
  splits jsonb,
  device text,
  appearance jsonb,
  trail bytea
);

create index if not exists attempts_by_player on :schema.attempts (player);

create index if not exists attempts_unfinished on :schema.attempts (started_at) where finished_at is null;

create index if not exists attempts_with_address on :schema.attempts (started_at) where address is not null;

create table if not exists :schema.entries (
  player uuid primary key,
  attempt uuid not null unique,
  name text not null,
  time_ms integer not null,
  device text not null,
  splits jsonb not null,
  appearance jsonb not null,
  course_version text not null,
  trail bytea not null,
  saved_at timestamptz not null default now()
);

create index if not exists entries_by_time on :schema.entries (time_ms, saved_at);

create table if not exists :schema.request_counts (
  address text not null,
  minute timestamptz not null,
  requests integer not null,
  primary key (address, minute)
);

create table if not exists :schema.bans (
  mark text primary key,
  until timestamptz not null
);
