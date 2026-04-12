/**
 * Run once to register slash commands with Discord.
 * Usage: npx tsx src/deploy-commands.ts
 */

import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { config } from './config';
import { commandData } from './commands';

const rest = new REST({ version: '10' }).setToken(config.discord.token);

(async () => {
  console.log(`Deploying ${commandData.length} command(s)...`);

  await rest.put(
    Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId),
    { body: commandData },
  );

  console.log('Commands deployed.');
})().catch((err) => {
  console.error('Deploy failed:', err);
  process.exit(1);
});
