# Caption collections setup

The first semester-project iteration adds two user-owned tables:

- `caption_collections` stores each signed-in user's named collections.
- `caption_collection_items` connects saved captions to those collections.

Apply `supabase/migrations/20261108000000_caption_collections.sql` to the same
Supabase project configured in `.env.local`. The migration enables row-level
security, so authenticated users can only read or change their own collections.

The item table references `caption_saves` with `on delete cascade`. When a user
removes a caption from Favorites, that caption is automatically removed from all
of the user's collections.

After applying the migration, refresh the Supabase schema cache if the API does
not discover the two tables immediately, then restart the Next.js development
server.
