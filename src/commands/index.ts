import { Collection } from 'discord.js';
import type {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from 'discord.js';

import * as link from './link';
import * as unlink from './unlink';
import * as report from './report';
import * as matches from './matches';
import * as cfg from './config';
import * as whoami from './whoami';

export interface Command {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export const commands = new Collection<string, Command>();

const all: Command[] = [link, unlink, report, matches, cfg, whoami];

for (const cmd of all) {
  commands.set(cmd.data.name, cmd);
}

export const commandData = all.map((c) => c.data.toJSON());
