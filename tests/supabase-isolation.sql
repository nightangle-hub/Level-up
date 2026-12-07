-- Synthetic fixture for the production save and private-media access rules.
-- owner_id is the disposable test user ID, never the production owner's ID.
create table public.saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  envelope jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by text
);
create table public.save_versions (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  version bigint not null,
  envelope jsonb not null,
  updated_by text,
  created_at timestamptz not null default now()
);
grant all on public.saves, public.save_versions to anon, authenticated, service_role;
alter table public.saves enable row level security;
alter table public.save_versions enable row level security;
create policy "own save readable" on public.saves for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own versions readable" on public.save_versions for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.push_save(p_envelope jsonb, p_base_version bigint, p_device text, p_archive boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  cur bigint;
  newv bigint;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if pg_column_size(p_envelope) > 6000000 then raise exception 'save too large'; end if;
  select version into cur from public.saves where user_id = uid for update;
  if cur is null then
    insert into public.saves (user_id, envelope, version, updated_by)
    values (uid, p_envelope, 1, left(p_device, 60));
    newv := 1;
  else
    if p_base_version is distinct from cur then
      return jsonb_build_object('ok', false, 'conflict', true, 'serverVersion', cur);
    end if;
    newv := cur + 1;
    if p_archive or not exists (
      select 1 from public.save_versions where user_id = uid and created_at > now() - interval '30 minutes'
    ) then
      insert into public.save_versions (user_id, version, envelope, updated_by)
      select user_id, version, envelope, updated_by from public.saves where user_id = uid;
    end if;
    update public.saves set envelope = p_envelope, version = newv, updated_at = now(),
      updated_by = left(p_device, 60) where user_id = uid;
    delete from public.save_versions v
      where v.user_id = uid
      and v.id not in (select id from public.save_versions where user_id = uid order by id desc limit 10)
      and v.id not in (
        select max(id) from public.save_versions where user_id = uid and created_at > now() - interval '14 days'
        group by (created_at at time zone 'Australia/Sydney')::date
      );
  end if;
  return jsonb_build_object('ok', true, 'version', newv);
end;
$function$;
revoke execute on function public.push_save(jsonb,bigint,text,boolean) from public, anon;
grant execute on function public.push_save(jsonb,bigint,text,boolean) to authenticated, service_role;

insert into storage.buckets (id, name, public) values ('private', 'private', false);
create policy "owner reads private media" on storage.objects for select to authenticated
  using (bucket_id = 'private' and (select auth.uid()) = :'owner_id'::uuid);
notify pgrst, 'reload schema';
