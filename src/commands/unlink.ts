import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';
import { unlinkUser, getLinkedUser } from '../db/users';

export const data = new SlashCommandBuilder()
  .setName('unlink')
  .setDescription('Unlink your Discord account from start.gg');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const linked = await getLinkedUser(interaction.user.id);
  if (!linked) {
    await interaction.editReply({ content: 'No account linked.' });
    return;
  }

  const ok = await unlinkUser(interaction.user.id);
  await interaction.editReply({
    content: ok
      ? `Unlinked from start.gg account \`${linked.startgg_slug}\`.`
      : 'Failed to unlink. Try again.',
  });
}
