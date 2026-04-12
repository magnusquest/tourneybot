import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
} from 'discord.js';
import { startgg } from '../startgg/client';
import { getLinkedUser } from '../db/users';
import { processCompletedSet } from '../tournament/manager';
import { SetState } from '../startgg/types';

export const data = new SlashCommandBuilder()
  .setName('report')
  .setDescription('Report the result of your current match')
  .addStringOption((opt) =>
    opt.setName('set_id').setDescription('Set ID (from match announcement)').setRequired(true),
  )
  .addStringOption((opt) =>
    opt
      .setName('winner')
      .setDescription('Who won?')
      .setRequired(true)
      .addChoices(
        { name: 'Player 1 (top slot)', value: 'slot0' },
        { name: 'Player 2 (bottom slot)', value: 'slot1' },
      ),
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  const setId = interaction.options.getString('set_id', true).trim();
  const winnerSlot = interaction.options.getString('winner', true) as 'slot0' | 'slot1';

  // Verify the caller is linked
  const linked = await getLinkedUser(interaction.user.id);
  if (!linked) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Red)
          .setDescription('You must `/link` your start.gg account first.'),
      ],
    });
    return;
  }

  const set = await startgg.getCalledSets().then((sets) => sets.find((s) => s.id === setId));
  if (!set) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Red)
          .setDescription(`Set \`${setId}\` not found or not currently active.`),
      ],
    });
    return;
  }

  // Verify reporter is in this set
  const reporterPlayerId = linked.startgg_player_id;
  const allPlayerIds = set.slots.flatMap((s) =>
    s.entrant?.participants.map((p) => p.playerId) ?? [],
  );
  if (!allPlayerIds.includes(reporterPlayerId)) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Red)
          .setDescription('You are not a participant in this set.'),
      ],
    });
    return;
  }

  const winnerSlotIdx = winnerSlot === 'slot0' ? 0 : 1;
  const winnerEntrant = set.slots[winnerSlotIdx].entrant;
  if (!winnerEntrant) {
    await interaction.editReply({ content: 'Invalid set slot.' });
    return;
  }

  const winnerId = winnerEntrant.id;
  const updatedSet = await startgg.reportSet({ setId, winnerId });

  const loserSlotIdx = winnerSlotIdx === 0 ? 1 : 0;
  const loserEntrant = set.slots[loserSlotIdx].entrant!;

  const embed = new EmbedBuilder()
    .setColor(Colors.Green)
    .setTitle(`Match reported — ${set.fullRoundText}`)
    .setDescription(
      `**Winner:** ${winnerEntrant.name}\n**Loser:** ${loserEntrant.name}\n\nChecking for next matches...`,
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });

  // Trigger next-match detection
  const newMatches = await processCompletedSet(interaction.client, updatedSet);

  if (newMatches.length > 0) {
    await interaction.followUp({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Blue)
          .setDescription(`${newMatches.length} new match(es) called. Check <#matches>.`),
      ],
    });
  }
}
