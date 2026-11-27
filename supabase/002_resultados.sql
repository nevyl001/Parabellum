begin;
alter table public.parabellum_registrations
  add column if not exists visits date[] not null default '{}',
  add column if not exists calories integer check (calories >= 0),
  add column if not exists burpees integer check (burpees between 0 and 1200),
  add column if not exists runners integer not null default 0 check (runners between 0 and 3),
  add column if not exists result_revision integer not null default 0;
grant update (visits, calories, burpees, runners, result_revision)
  on public.parabellum_registrations to service_role;
notify pgrst, 'reload schema';
commit;
