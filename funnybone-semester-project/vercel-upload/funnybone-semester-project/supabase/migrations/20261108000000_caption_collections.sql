begin;

create table if not exists public.caption_collections (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_by_user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  modified_by_user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  created_datetime_utc timestamptz not null default now(),
  modified_datetime_utc timestamptz not null default now()
);

create unique index if not exists caption_collections_profile_name_unique
  on public.caption_collections (profile_id, lower(btrim(name)));

create index if not exists caption_collections_profile_id_idx
  on public.caption_collections (profile_id);

create table if not exists public.caption_collection_items (
  collection_id uuid not null references public.caption_collections(id) on delete cascade,
  caption_save_id bigint not null references public.caption_saves(id) on delete cascade,
  caption_id uuid not null references public.captions(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_by_user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  created_datetime_utc timestamptz not null default now(),
  primary key (collection_id, caption_id),
  unique (collection_id, caption_save_id)
);

create index if not exists caption_collection_items_profile_id_idx
  on public.caption_collection_items (profile_id);

create index if not exists caption_collection_items_caption_id_idx
  on public.caption_collection_items (caption_id);

alter table public.caption_collections enable row level security;
alter table public.caption_collection_items enable row level security;

drop policy if exists "Users can view their own caption collections"
  on public.caption_collections;
create policy "Users can view their own caption collections"
  on public.caption_collections for select
  using (auth.uid() = profile_id);

drop policy if exists "Users can create their own caption collections"
  on public.caption_collections;
create policy "Users can create their own caption collections"
  on public.caption_collections for insert
  with check (
    auth.uid() = profile_id
    and auth.uid() = created_by_user_id
    and auth.uid() = modified_by_user_id
  );

drop policy if exists "Users can update their own caption collections"
  on public.caption_collections;
create policy "Users can update their own caption collections"
  on public.caption_collections for update
  using (auth.uid() = profile_id)
  with check (
    auth.uid() = profile_id
    and auth.uid() = modified_by_user_id
  );

drop policy if exists "Users can delete their own caption collections"
  on public.caption_collections;
create policy "Users can delete their own caption collections"
  on public.caption_collections for delete
  using (auth.uid() = profile_id);

drop policy if exists "Users can view their own caption collection items"
  on public.caption_collection_items;
create policy "Users can view their own caption collection items"
  on public.caption_collection_items for select
  using (auth.uid() = profile_id);

drop policy if exists "Users can add their saved captions to their collections"
  on public.caption_collection_items;
create policy "Users can add their saved captions to their collections"
  on public.caption_collection_items for insert
  with check (
    auth.uid() = profile_id
    and auth.uid() = created_by_user_id
    and exists (
      select 1
      from public.caption_collections collections
      where collections.id = collection_id
        and collections.profile_id = auth.uid()
    )
    and exists (
      select 1
      from public.caption_saves saves
      where saves.id = caption_save_id
        and saves.caption_id = caption_id
        and saves.profile_id = auth.uid()
    )
  );

drop policy if exists "Users can remove items from their caption collections"
  on public.caption_collection_items;
create policy "Users can remove items from their caption collections"
  on public.caption_collection_items for delete
  using (auth.uid() = profile_id);

grant select, insert, update, delete on public.caption_collections to authenticated;
grant select, insert, delete on public.caption_collection_items to authenticated;

commit;
