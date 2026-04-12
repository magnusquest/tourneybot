import { supabase } from './client';

export interface LinkedUser {
  discord_id: string;
  startgg_player_id: string;
  startgg_slug: string;
  discord_tag: string;
  linked_at: string;
}

export async function linkUser(
  discordId: string,
  discordTag: string,
  startggPlayerId: string,
  startggSlug: string,
): Promise<{ data: LinkedUser | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('linked_users')
    .upsert(
      {
        discord_id: discordId,
        discord_tag: discordTag,
        startgg_player_id: startggPlayerId,
        startgg_slug: startggSlug,
        linked_at: new Date().toISOString(),
      },
      { onConflict: 'discord_id' },
    )
    .select()
    .single();

  return { data: data as LinkedUser | null, error: error as Error | null };
}

export async function getLinkedUser(discordId: string): Promise<LinkedUser | null> {
  const { data } = await supabase
    .from('linked_users')
    .select('*')
    .eq('discord_id', discordId)
    .single();
  return data as LinkedUser | null;
}

export async function getLinkedUserByStartggId(startggPlayerId: string): Promise<LinkedUser | null> {
  const { data } = await supabase
    .from('linked_users')
    .select('*')
    .eq('startgg_player_id', startggPlayerId)
    .single();
  return data as LinkedUser | null;
}

export async function unlinkUser(discordId: string): Promise<boolean> {
  const { error } = await supabase
    .from('linked_users')
    .delete()
    .eq('discord_id', discordId);
  return !error;
}
