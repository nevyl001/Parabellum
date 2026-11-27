begin;

create table if not exists public.parabellum_athletes (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  name text not null,
  phone text not null
);
alter table public.parabellum_athletes enable row level security;
revoke all on public.parabellum_athletes from public, anon, authenticated;

alter table public.parabellum_registrations
  add column if not exists athlete_id uuid references public.parabellum_athletes on delete cascade,
  add column if not exists athlete_two_id uuid references public.parabellum_athletes on delete cascade,
  add column if not exists athlete_three_id uuid references public.parabellum_athletes on delete cascade;

insert into public.parabellum_athletes (email,name,phone)
select distinct on (lower(trim(email))) lower(trim(email)),captain,contact
from public.parabellum_registrations where nullif(trim(email),'') is not null
order by lower(trim(email)),created_at,id
on conflict (email) do nothing;

update public.parabellum_registrations r set athlete_id=a.id
from public.parabellum_athletes a
where r.athlete_id is null and a.email=lower(trim(r.email));

do $$
declare r record; new_id uuid;
begin
  for r in select id,captain,contact from public.parabellum_registrations where athlete_id is null loop
    insert into public.parabellum_athletes (name,phone) values (r.captain,r.contact) returning id into new_id;
    update public.parabellum_registrations set athlete_id=new_id where id=r.id;
  end loop;
end $$;

-- Older tercias did not collect teammate emails, so each legacy link remains independent.
do $$
declare r record; new_id uuid;
begin
  for r in select id,member_two,member_three,athlete_two_id,athlete_three_id
    from public.parabellum_registrations where challenge='team'
  loop
    if r.athlete_two_id is null and nullif(trim(r.member_two),'') is not null then
      insert into public.parabellum_athletes(name,phone) values (r.member_two,'') returning id into new_id;
      update public.parabellum_registrations set athlete_two_id=new_id where id=r.id;
    end if;
    if r.athlete_three_id is null and nullif(trim(r.member_three),'') is not null then
      insert into public.parabellum_athletes(name,phone) values (r.member_three,'') returning id into new_id;
      update public.parabellum_registrations set athlete_three_id=new_id where id=r.id;
    end if;
  end loop;
end $$;
grant select (id,name,email) on public.parabellum_athletes to service_role;

create index if not exists parabellum_athlete_primary_idx on public.parabellum_registrations(athlete_id,challenge);
create index if not exists parabellum_athlete_two_idx on public.parabellum_registrations(athlete_two_id);
create index if not exists parabellum_athlete_three_idx on public.parabellum_registrations(athlete_three_id);

create or replace function public.parabellum_register_many(entries jsonb, athletes jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  person jsonb;
  item jsonb;
  profile public.parabellum_athletes%rowtype;
  ids jsonb := '{}'::jsonb;
  primary_id uuid;
  two_id uuid;
  three_id uuid;
  inserted jsonb := '[]'::jsonb;
begin
  -- Acquire profile locks in email order so simultaneous submissions serialize.
  for person in select p from jsonb_array_elements(athletes) p order by p->>'email' loop
    insert into public.parabellum_athletes(email,name,phone)
    values (person->>'email',person->>'name',person->>'phone')
    on conflict (email) do nothing;
    select * into strict profile from public.parabellum_athletes
      where email=person->>'email' for update;
    if lower(profile.name)<>lower(person->>'name') or regexp_replace(profile.phone,'^52([0-9]{10})$','\1')<>(person->>'phone') then
      raise unique_violation using message='Profile details do not match';
    end if;
    ids:=ids||jsonb_build_object(person->>'slot',profile.id);
  end loop;
  primary_id:=(ids->>'captain')::uuid;
  two_id:=(ids->>'two')::uuid;
  three_id:=(ids->>'three')::uuid;
  for item in select x from jsonb_array_elements(entries) x loop
    if item->>'challenge'='team' then
      if exists (
        select 1 from public.parabellum_registrations r where r.challenge='team'
        and (r.athlete_id in (primary_id,two_id,three_id) or r.athlete_two_id in (primary_id,two_id,three_id)
          or r.athlete_three_id in (primary_id,two_id,three_id))
      ) then continue; end if;
    elsif exists(
      select 1 from public.parabellum_registrations r where r.athlete_id=primary_id and r.challenge=item->>'challenge'
    ) then continue;
    end if;
    insert into public.parabellum_registrations
      (id,challenge,captain,contact,email,team,member_two,member_three,category,photos,athlete_id,athlete_two_id,athlete_three_id)
    values
      (item->>'id',item->>'challenge',item->>'captain',item->>'contact',item->>'email',item->>'team',
       item->>'member_two',item->>'member_three',item->>'category',item->'photos',primary_id,
       case when item->>'challenge'='team' then two_id end,
       case when item->>'challenge'='team' then three_id end);
    inserted:=inserted||jsonb_build_array(jsonb_build_object('id',item->>'id','challenge',item->>'challenge'));
  end loop;
  if jsonb_array_length(inserted)<>jsonb_array_length(entries) then
    raise unique_violation using message='One or more participations already exist';
  end if;
  return inserted;
end;
$$;

create or replace function public.parabellum_delete_athlete(target uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare removed uuid;
begin
  delete from public.parabellum_athletes where id=target returning id into removed;
  return jsonb_build_object('deleted',removed is not null);
end;
$$;

revoke all on function public.parabellum_register_many(jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.parabellum_delete_athlete(uuid) from public, anon, authenticated;
grant execute on function public.parabellum_register_many(jsonb,jsonb) to service_role;
grant execute on function public.parabellum_delete_athlete(uuid) to service_role;
notify pgrst,'reload schema';
commit;
