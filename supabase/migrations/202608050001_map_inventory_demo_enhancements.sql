alter table public.organisations
  add column if not exists map_layer text,
  add column if not exists activity_short text,
  add column if not exists families_reached integer not null default 0,
  add column if not exists map_color text;
