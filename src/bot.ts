import { Client, GatewayIntentBits, Partials, TextChannel } from 'discord.js';
import { config } from './config';

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

/**
 * Find a text channel by configured ID (env var) or by name fallback.
 * key: 'announcements' | 'matches' | 'admin'
 */
export function findChannel(
  c: Client,
  key: keyof typeof config.channels,
): TextChannel | null {
  const guild = c.guilds.cache.first();
  if (!guild) return null;

  const configuredId = config.channels[key];
  if (configuredId) {
    const ch = guild.channels.cache.get(configuredId);
    if (ch?.isTextBased()) return ch as TextChannel;
  }

  // fallback: match by name
  const nameMap: Record<string, string[]> = {
    announcements: ['announcements', 'general'],
    matches: ['matches', 'match-results', 'bracket'],
    admin: ['admin', 'to-admin', 'mod'],
  };

  const names = nameMap[key] ?? [key];
  for (const name of names) {
    const ch = guild.channels.cache.find(
      (c) => c.isTextBased() && c.name.toLowerCase().includes(name),
    );
    if (ch) return ch as TextChannel;
  }

  return null;
}
