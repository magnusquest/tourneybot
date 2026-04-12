-- Run this in your Supabase SQL editor to set up the required table.

create table if not exists linked_users (
  discord_id        text primary key,
  discord_tag       text not null,
  startgg_player_id text not null,
  startgg_slug      text not null,
  linked_at         timestamptz not null default now()
);

-- Index for reverse lookup (startgg_player_id → discord_id)
create index if not exists idx_linked_users_startgg_player_id
  on linked_users (startgg_player_id);
