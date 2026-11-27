begin;

create or replace function public.parabellum_register_many(entries jsonb, athletes jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  person jsonb;
  item jsonb;
  profile public.parabellum_athletes%rowtype;
  ids jsonb := '{}'::jsonb;
  saved jsonb := '{}'::jsonb;
  portrait text;
  slot text;
  primary_id uuid;
  two_id uuid;
  three_id uuid;
  inserted jsonb := '[]'::jsonb;
begin
  -- Acquire profile locks in email order so simultaneous submissions serialize.
  for person in select p from jsonb_array_elements(athletes) p order by p->>'email' loop
    if coalesce((person->>'existing')::boolean,false) then
      select * into strict profile from public.parabellum_athletes
        where email=person->>'email' for update;
      select case when r.athlete_id=profile.id then r.photos->>'captain'
                  when r.athlete_two_id=profile.id then r.photos->>'two'
                  else r.photos->>'three' end
      into portrait
      from public.parabellum_registrations r
      where (r.athlete_id=profile.id and nullif(r.photos->>'captain','') is not null)
         or (r.athlete_two_id=profile.id and nullif(r.photos->>'two','') is not null)
         or (r.athlete_three_id=profile.id and nullif(r.photos->>'three','') is not null)
      order by r.created_at desc,r.id desc limit 1;
      if portrait is null then raise no_data_found; end if;
      saved:=saved||jsonb_build_object(person->>'slot',jsonb_build_object(
        'name',profile.name,'phone',profile.phone,'photo',portrait));
    else
    insert into public.parabellum_athletes(email,name,phone)
    values (person->>'email',person->>'name',person->>'phone')
    on conflict (email) do nothing;
    select * into strict profile from public.parabellum_athletes
      where email=person->>'email' for update;
    if lower(profile.name)<>lower(person->>'name') or regexp_replace(profile.phone,'^52([0-9]{10})$','\1')<>(person->>'phone') then
      raise unique_violation using message='Profile details do not match';
    end if;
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
    ) then
      if saved ? 'captain' then
        raise unique_violation using message='One or more participations already exist';
      end if;
      continue;
    end if;
    for slot in select jsonb_object_keys(saved) loop
      if slot='captain' or item->>'challenge'='team' then
        item:=jsonb_set(item,array['photos',slot],saved->slot->'photo');
      end if;
    end loop;
    insert into public.parabellum_registrations
      (id,challenge,captain,contact,email,team,member_two,member_three,category,photos,athlete_id,athlete_two_id,athlete_three_id)
    values
      (item->>'id',item->>'challenge',coalesce(saved->'captain'->>'name',item->>'captain'),coalesce(saved->'captain'->>'phone',item->>'contact'),item->>'email',item->>'team',
       case when item->>'challenge'='team' then coalesce(saved->'two'->>'name',item->>'member_two') end,
       case when item->>'challenge'='team' then coalesce(saved->'three'->>'name',item->>'member_three') end,item->>'category',item->'photos',primary_id,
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

revoke all on function public.parabellum_register_many(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.parabellum_register_many(jsonb,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
