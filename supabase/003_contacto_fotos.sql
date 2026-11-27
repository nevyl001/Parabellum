begin;
alter table public.parabellum_registrations
 add column if not exists email text,
 add column if not exists photos jsonb not null default '{}';
notify pgrst, 'reload schema';
commit;
