/**
 * Tournament match manager.
 * Orchestrates match flow: report → detect ready sets → call + announce.
 */

import {
  Client,
  TextChannel,
  EmbedBuilder,
  Colors,
} from 'discord.js';
import { startgg } from '../startgg/client';
import { getLinkedUserByStartggId } from '../db/users';
import { getBestOf } from './config';
import type { StartggSet } from '../startgg/types';
import { SetState } from '../startgg/types';
import { findChannel } from '../bot';

// ── Placing estimate from round ───────────────────────────────────────────────

/**
 * Rough placing estimate from round number.
 * Positive = winners side, negative = losers side.
 * This drives best-of selection until real placements are available from API.
 */
function estimatePlacing(set: StartggSet): number {
  const roundAbs = Math.abs(set.round);
  // GF / WF / LF heuristics
  if (set.fullRoundText.includes('Grand Finals')) return 1;
  if (set.fullRoundText.includes('Winners Finals') || set.fullRoundText.includes('Losers Finals')) return 3;
  if (set.fullRoundText.includes('Semis')) return 5;
  return roundAbs <= 1 ? 9 : 13;
}

// ── Mention helpers ───────────────────────────────────────────────────────────

async function mentionForPlayer(
  playerId: string,
  fallbackTag: string,
): Promise<string> {
  const linked = await getLinkedUserByStartggId(playerId).catch(() => null);
  return linked ? `<@${linked.discord_id}>` : `**${fallbackTag}**`;
}

// ── Announce a newly called set ───────────────────────────────────────────────

export async function announceSet(client: Client, set: StartggSet): Promise<void> {
  const channel = findChannel(client, 'matches') as TextChannel | null;
  if (!channel) return;

  const slot0 = set.slots[0];
  const slot1 = set.slots[1];
  if (!slot0.entrant || !slot1.entrant) return;

  const p0 = slot0.entrant.participants[0];
  const p1 = slot1.entrant.participants[0];

  const mention0 = await mentionForPlayer(p0.playerId, p0.gamerTag);
  const mention1 = await mentionForPlayer(p1.playerId, p1.gamerTag);

  const placing = estimatePlacing(set);
  const bestOf = getBestOf(placing);

  const embed = new EmbedBuilder()
    .setColor(Colors.Gold)
    .setTitle(`📣 Match Ready — ${set.fullRoundText}`)
    .setDescription(
      `${mention0} vs ${mention1}\n` +
      `**Format:** Best of ${bestOf}\n` +
      `**Set ID:** \`${set.id}\` (${set.identifier})`,
    )
    .setFooter({ text: 'Report with /report' })
    .setTimestamp();

  await channel.send({ embeds: [embed] });
}

// ── Core flow: after a set completes, call newly ready sets ──────────────────

export async function processCompletedSet(
  client: Client,
  completedSet: StartggSet,
): Promise<StartggSet[]> {
  const ready = await startgg.getReadySets();
  const called: StartggSet[] = [];

  for (const s of ready) {
    const calledSet = await startgg.callSet(s.id);
    await announceSet(client, calledSet);
    called.push(calledSet);
  }

  return called;
}

// ── Announce all currently called sets (e.g. on bot restart) ─────────────────

export async function announceCurrentMatches(client: Client): Promise<void> {
  const called = await startgg.getCalledSets();
  for (const set of called) {
    await announceSet(client, set);
  }
}
