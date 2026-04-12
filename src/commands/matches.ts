import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
} from 'discord.js';
import { startgg } from '../startgg/client';

export const data = new SlashCommandBuilder()
  .setName('matches')
  .setDescription('List all currently active matches');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  const called = await startgg.getCalledSets();

  if (called.length === 0) {
    await interaction.editReply({ content: 'No active matches right now.' });
    return;
  }

  const lines = called.map((s) => {
    const p0 = s.slots[0].entrant?.name ?? 'TBD';
    const p1 = s.slots[1].entrant?.name ?? 'TBD';
    return `\`${s.id}\` **${s.fullRoundText}** — ${p0} vs ${p1} (BO${s.bestOf})`;
  });

  const embed = new EmbedBuilder()
    .setColor(Colors.Gold)
    .setTitle(`Active Matches (${called.length})`)
    .setDescription(lines.join('\n'))
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}
