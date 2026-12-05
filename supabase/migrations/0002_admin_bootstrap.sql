-- First administrator: the studio's own address becomes admin on signup.
-- Further admins are promoted from the admin dashboard (role changes are admin-only).
create table if not exists public.admin_emails (email text primary key);
alter table public.admin_emails enable row level security; -- no policies: invisible through the API
insert into public.admin_emails (email) values ('takweencreative@gmail.com') on conflict do nothing;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  wanted text := coalesce(new.raw_user_meta_data ->> 'role', 'client');
  is_admin_email boolean := exists (select 1 from public.admin_emails where email = lower(new.email));
begin
  insert into public.profiles (id, role, full_name, locale)
  values (
    new.id,
    case when is_admin_email then 'admin'::public.user_role
         when wanted = 'designer' then 'designer'::public.user_role
         else 'client'::public.user_role end,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    case when new.raw_user_meta_data ->> 'locale' = 'ar' then 'ar' else 'fr' end
  );
  insert into public.profile_private (id) values (new.id);
  return new;
end $$;

-- If that account already exists, promote it now. (Runs as the migration owner, so the
-- admin-only guard on role changes is bypassed through auth.uid() being null.)
alter table public.profiles disable trigger profiles_guard;
update public.profiles p set role = 'admin'
  from auth.users u where u.id = p.id and lower(u.email) in (select email from public.admin_emails);
alter table public.profiles enable trigger profiles_guard;
