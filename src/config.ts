import 'dotenv/config';

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const config = {
  discord: {
    token: required('DISCORD_TOKEN'),
    clientId: required('DISCORD_CLIENT_ID'),
    guildId: required('DISCORD_GUILD_ID'),
  },
  supabase: {
    url: required('SUPABASE_URL'),
    anonKey: required('SUPABASE_ANON_KEY'),
  },
  startgg: {
    apiKey: process.env.STARTGG_API_KEY ?? '',
    useMock: process.env.STARTGG_USE_MOCK !== 'false',
  },
  channels: {
    announcements: process.env.CHANNEL_ANNOUNCEMENTS,
    matches: process.env.CHANNEL_MATCHES,
    admin: process.env.CHANNEL_ADMIN,
  },
};
