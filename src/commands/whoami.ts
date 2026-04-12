import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
} from 'discord.js';
import { getLinkedUser } from '../db/users';
import { startgg } from '../startgg/client';

export const data = new SlashCommandBuilder()
  .setName('whoami')
  .setDescription('Show your linked start.gg account');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const linked = await getLinkedUser(interaction.user.id);
  if (!linked) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Yellow)
          .setDescription('No account linked. Use `/link <slug>` to connect your start.gg profile.'),
      ],
    });
    return;
  }

  const player = await startgg.getPlayerById(linked.startgg_player_id);

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle('Your linked account')
        .addFields(
          { name: 'Discord', value: interaction.user.tag, inline: true },
          {
            name: 'start.gg tag',
            value: player
              ? `${player.prefix ? `${player.prefix} | ` : ''}${player.gamerTag}`
              : linked.startgg_slug,
            inline: true,
          },
          { name: 'Linked at', value: new Date(linked.linked_at).toLocaleDateString(), inline: true },
        ),
    ],
  });
}
