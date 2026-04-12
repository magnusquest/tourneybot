import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
  PermissionFlagsBits,
} from 'discord.js';
import { setRule, removeRule, getRules, resetConfig } from '../tournament/config';

export const data = new SlashCommandBuilder()
  .setName('config')
  .setDescription('Configure tournament settings (admin only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addSubcommand((sub) =>
    sub
      .setName('set_bo')
      .setDescription('Set best-of format for top-N placing')
      .addIntegerOption((opt) =>
        opt
          .setName('top_n')
          .setDescription('Apply BO format when placing <= this (e.g. 3 = top 3)')
          .setRequired(true)
          .setMinValue(1),
      )
      .addIntegerOption((opt) =>
        opt
          .setName('best_of')
          .setDescription('3 or 5')
          .setRequired(true)
          .addChoices({ name: 'Best of 3', value: 3 }, { name: 'Best of 5', value: 5 }),
      ),
  )
  .addSubcommand((sub) =>
    sub
      .setName('remove_rule')
      .setDescription('Remove a best-of rule for a top-N placing')
      .addIntegerOption((opt) =>
        opt.setName('top_n').setDescription('The top-N rule to remove').setRequired(true),
      ),
  )
  .addSubcommand((sub) => sub.setName('show').setDescription('Show current config'))
  .addSubcommand((sub) => sub.setName('reset').setDescription('Reset config to defaults'));

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const sub = interaction.options.getSubcommand();

  if (sub === 'set_bo') {
    const topN = interaction.options.getInteger('top_n', true);
    const bestOf = interaction.options.getInteger('best_of', true) as 3 | 5;
    setRule(topN, bestOf);
    await interaction.editReply(`Set: top ${topN} → Best of ${bestOf}.`);
  } else if (sub === 'remove_rule') {
    const topN = interaction.options.getInteger('top_n', true);
    const removed = removeRule(topN);
    await interaction.editReply(removed ? `Removed rule for top ${topN}.` : `No rule found for top ${topN}.`);
  } else if (sub === 'reset') {
    resetConfig();
    await interaction.editReply('Config reset to defaults.');
  } else {
    // show
    const rules = getRules();
    const lines =
      rules.length > 0
        ? rules.map((r) => `Top ${r.topN} → Best of ${r.bestOf}`)
        : ['No rules configured.'];

    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(Colors.Blurple)
          .setTitle('Tournament Config')
          .setDescription(lines.join('\n')),
      ],
    });
  }
}
