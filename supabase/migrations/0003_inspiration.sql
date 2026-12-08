-- =============================================================================
-- Inspiration: community gallery where designers share their own work.
--   * designers publish posts (1–8 images, title, description, category, tags)
--   * publishing requires confirming authorship (they own the work)
--   * everyone can browse; signed-in users can like; anyone can share
--   * signed-in users can report a post; admins can hide/restore it
-- =============================================================================

create type public.post_status as enum ('published', 'hidden', 'removed');

-- array_to_string is only STABLE; tags are plain text so this wrapper is safe to mark IMMUTABLE
-- (needed for the generated search column).
create or replace function public.tags_to_text(tags text[]) returns text
language sql immutable parallel safe as $$ select coalesce(array_to_string(tags, ' '), '') $$;

create table public.design_posts (
  id              uuid primary key default gen_random_uuid(),
  designer_id     uuid not null references public.profiles (id) on delete cascade,
  category_id     int references public.categories (id) on delete set null,
  title           text not null check (char_length(title) between 3 and 90),
  description     text check (char_length(description) <= 2000),
  tags            text[] not null default '{}' check (cardinality(tags) <= 8),
  cover_path      text not null,
  status          public.post_status not null default 'published',
  ownership_confirmed boolean not null check (ownership_confirmed),
  moderation_note text,
  likes_count     int not null default 0,
  views           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  search          tsvector generated always as (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || public.tags_to_text(tags))
  ) stored
);
create index design_posts_feed_idx on public.design_posts (status, created_at desc);
create index design_posts_popular_idx on public.design_posts (status, likes_count desc);
create index design_posts_designer_idx on public.design_posts (designer_id, created_at desc);
create index design_posts_search_idx on public.design_posts using gin (search);
create index design_posts_tags_idx on public.design_posts using gin (tags);

create table public.design_post_images (
  id      uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.design_posts (id) on delete cascade,
  path    text not null,
  width   int,
  height  int,
  sort    int not null default 0
);
create index design_post_images_post_idx on public.design_post_images (post_id, sort);

create table public.design_likes (
  post_id    uuid not null references public.design_posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index design_likes_user_idx on public.design_likes (user_id);

create table public.design_reports (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.design_posts (id) on delete cascade,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reason      text not null check (reason in ('copyright', 'inappropriate', 'spam', 'other')),
  details     text check (char_length(details) <= 1000),
  resolved    boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (post_id, reporter_id)
);

-- Designers cannot touch moderation fields or counters; admins can.
create or replace function public.guard_design_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    if not (public.current_role_is('designer') or public.is_admin()) then
      raise exception 'Only designers can publish designs';
    end if;
    if not public.is_admin() then
      new.designer_id := auth.uid();
      new.status := 'published';
      new.likes_count := 0; new.views := 0; new.moderation_note := null;
    end if;
    return new;
  end if;
  if not public.is_admin() then
    new.designer_id := old.designer_id;
    new.likes_count := old.likes_count;
    new.views := old.views;
    new.moderation_note := old.moderation_note;
    -- an owner may hide/unhide their own post, but never undo an admin removal
    if old.status = 'removed' or new.status = 'removed' then new.status := old.status; end if;
  end if;
  return new;
end $$;
create trigger design_posts_guard before insert or update on public.design_posts
  for each row execute function public.guard_design_post();

-- Like counter maintained by trigger (no client write on the counter).
create or replace function public.on_design_like() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.design_posts set likes_count = likes_count + 1 where id = new.post_id;
  else
    update public.design_posts set likes_count = greatest(likes_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;
create trigger design_likes_count after insert or delete on public.design_likes
  for each row execute function public.on_design_like();

-- Views: counted through a function (anonymous visitors included), at most one bump per call.
create or replace function public.bump_design_view(p_post_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.design_posts set views = views + 1 where id = p_post_id and status = 'published';
$$;

-- Admin moderation: hide / restore / remove with a note; resolves open reports.
create or replace function public.moderate_design_post(p_post_id uuid, p_status public.post_status, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare p public.design_posts;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.design_posts set status = p_status, moderation_note = p_note where id = p_post_id returning * into p;
  if not found then raise exception 'Post not found'; end if;
  update public.design_reports set resolved = true where post_id = p_post_id and not resolved;
  if p_status <> 'published' then
    perform public.notify(p.designer_id, 'design_hidden', jsonb_build_object('post_id', p.id, 'title', p.title, 'note', p_note));
  end if;
end $$;

-- ---------------------------------------------------------------- RLS
alter table public.design_posts       enable row level security;
alter table public.design_post_images enable row level security;
alter table public.design_likes       enable row level security;
alter table public.design_reports     enable row level security;

create policy design_posts_read on public.design_posts for select
  using (status = 'published' or designer_id = auth.uid() or public.is_admin());
create policy design_posts_insert on public.design_posts for insert
  with check (public.current_role_is('designer') or public.is_admin());
create policy design_posts_update on public.design_posts for update
  using (designer_id = auth.uid() or public.is_admin());
create policy design_posts_delete on public.design_posts for delete
  using (designer_id = auth.uid() or public.is_admin());

create policy design_images_read on public.design_post_images for select
  using (exists (select 1 from public.design_posts p where p.id = post_id
    and (p.status = 'published' or p.designer_id = auth.uid() or public.is_admin())));
create policy design_images_write on public.design_post_images for all
  using (exists (select 1 from public.design_posts p where p.id = post_id and (p.designer_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.design_posts p where p.id = post_id and (p.designer_id = auth.uid() or public.is_admin())));

create policy design_likes_read on public.design_likes for select using (true);
create policy design_likes_insert on public.design_likes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.design_posts p where p.id = post_id and p.status = 'published'));
create policy design_likes_delete on public.design_likes for delete to authenticated using (user_id = auth.uid());

create policy design_reports_insert on public.design_reports for insert to authenticated with check (reporter_id = auth.uid());
create policy design_reports_read on public.design_reports for select using (reporter_id = auth.uid() or public.is_admin());
create policy design_reports_admin on public.design_reports for update using (public.is_admin());

-- ---------------------------------------------------------------- storage
-- Public bucket; path: <designer_id>/<post_id>/<file>. Only the owner writes in their folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inspiration', 'inspiration', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "inspiration public read" on storage.objects for select using (bucket_id = 'inspiration');
create policy "inspiration designer write" on storage.objects for insert to authenticated
  with check (bucket_id = 'inspiration' and (storage.foldername(name))[1] = auth.uid()::text
    and (public.current_role_is('designer') or public.is_admin()));
create policy "inspiration owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'inspiration' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
