import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
} from 'discord.js';
import { startgg } from '../startgg/client';
import { linkUser, getLinkedUser } from '../db/users';

export const data = new SlashCommandBuilder()
  .setName('link')
  .setDescription('Link your Discord account to your start.gg profile')
  .addStringOption((opt) =>
    opt
      .setName('slug')
      .setDescription('Your start.gg player slug (e.g. "mango" from start.gg/user/mango)')
      .setRequired(true),
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const slug = interaction.options.getString('slug', true).toLowerCase().trim();
  const player = await startgg.getPlayerBySlug(slug);

  if (!player) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle('Player not found')
          .setDescription(`No start.gg player found with slug \`${slug}\`.\nCheck your URL: start.gg/user/**slug**`),
      ],
    });
    return;
  }

  const { error } = await linkUser(
    interaction.user.id,
    interaction.user.tag,
    player.id,
    player.slug,
  );

  if (error) {
    await interaction.editReply({ content: `DB error: ${error.message}` });
    return;
  }

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle('Account linked!')
        .setDescription(
          `Discord: ${interaction.user.tag}\nstart.gg: **${player.prefix ? `${player.prefix} | ` : ''}${player.gamerTag}** (\`${player.slug}\`)`,
        ),
    ],
  });
}
