begin;
alter table public.parabellum_registrations
  drop constraint if exists parabellum_registrations_challenge_check,
  add constraint parabellum_registrations_challenge_check
    check (challenge in ('winter', 'run', 'team', 'bike'));
notify pgrst, 'reload schema';
commit;
