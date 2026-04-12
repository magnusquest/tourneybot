/**
 * Mock start.gg data store.
 * Swap out individual methods here when real API is ready.
 */

import {
  StartggEvent,
  StartggPhase,
  StartggPhaseGroup,
  StartggSet,
  SetState,
  EventState,
  ReportSetInput,
  StartggPlayer,
} from './types';

// ── Seed data ────────────────────────────────────────────────────────────────

const MOCK_PLAYERS: StartggPlayer[] = [
  { id: 'p1', gamerTag: 'Mango', slug: 'mango', prefix: 'C9' },
  { id: 'p2', gamerTag: 'Armada', slug: 'armada', prefix: 'Alliance' },
  { id: 'p3', gamerTag: 'Hungrybox', slug: 'hungrybox', prefix: 'Liquid' },
  { id: 'p4', gamerTag: 'Leffen', slug: 'leffen', prefix: 'TSM' },
  { id: 'p5', gamerTag: 'PPMD', slug: 'ppmd' },
  { id: 'p6', gamerTag: 'Plup', slug: 'plup', prefix: 'Rogue' },
  { id: 'p7', gamerTag: 'Westballz', slug: 'westballz' },
  { id: 'p8', gamerTag: 'Crush', slug: 'crush' },
];

function makeSet(
  id: string,
  identifier: string,
  round: number,
  fullRoundText: string,
  bestOf: number,
  p1Idx: number,
  p2Idx: number,
  state: SetState = SetState.CREATED,
): StartggSet {
  return {
    id,
    identifier,
    state,
    round,
    fullRoundText,
    bestOf,
    slots: [
      {
        slotIndex: 0,
        entrant: {
          id: `e${p1Idx + 1}`,
          name: MOCK_PLAYERS[p1Idx].gamerTag,
          participants: [{ playerId: MOCK_PLAYERS[p1Idx].id, gamerTag: MOCK_PLAYERS[p1Idx].gamerTag, prefix: MOCK_PLAYERS[p1Idx].prefix }],
        },
      },
      {
        slotIndex: 1,
        entrant: {
          id: `e${p2Idx + 1}`,
          name: MOCK_PLAYERS[p2Idx].gamerTag,
          participants: [{ playerId: MOCK_PLAYERS[p2Idx].id, gamerTag: MOCK_PLAYERS[p2Idx].gamerTag, prefix: MOCK_PLAYERS[p2Idx].prefix }],
        },
      },
    ],
  };
}

// 8-man double-elim skeleton (winners side only for brevity, losers added too)
const MOCK_SETS: StartggSet[] = [
  // Winners Round 1
  makeSet('s1', 'W1', 1, 'Winners Round 1', 3, 0, 7, SetState.CALLED),
  makeSet('s2', 'W2', 1, 'Winners Round 1', 3, 1, 6, SetState.CALLED),
  makeSet('s3', 'W3', 1, 'Winners Round 1', 3, 2, 5, SetState.CALLED),
  makeSet('s4', 'W4', 1, 'Winners Round 1', 3, 3, 4, SetState.CALLED),
  // Winners Semis
  makeSet('s5', 'W5', 2, 'Winners Semis', 3, 0, 1),
  makeSet('s6', 'W6', 2, 'Winners Semis', 3, 2, 3),
  // Losers Round 1
  makeSet('s7', 'L1', -1, 'Losers Round 1', 3, 4, 5),
  makeSet('s8', 'L2', -1, 'Losers Round 1', 3, 6, 7),
  // Winners Finals
  makeSet('s9', 'WF', 3, 'Winners Finals', 5, 0, 1),
  // Losers Quarters
  makeSet('s10', 'LQ1', -2, 'Losers Quarters', 3, 2, 3),
  makeSet('s11', 'LQ2', -2, 'Losers Quarters', 3, 4, 5),
  // Losers Semis
  makeSet('s12', 'LSF', -3, 'Losers Semis', 5, 0, 1),
  // Losers Finals
  makeSet('s13', 'LF', -4, 'Losers Finals', 5, 0, 1),
  // Grand Finals
  makeSet('s14', 'GF', 4, 'Grand Finals', 5, 0, 1),
];

const MOCK_EVENT: StartggEvent = {
  id: 'evt1',
  name: 'Mock Melee Singles',
  slug: 'mock-melee-singles',
  state: EventState.ACTIVE,
  numEntrants: 8,
  phases: [
    {
      id: 'ph1',
      name: 'Bracket',
      bracketType: 'DOUBLE_ELIMINATION',
      numSeeds: 8,
      phaseGroups: [
        {
          id: 'pg1',
          displayIdentifier: 'A',
          sets: MOCK_SETS,
        },
      ],
    } as StartggPhase,
  ],
};

// ── Mutable state ─────────────────────────────────────────────────────────────

const sets = new Map<string, StartggSet>(MOCK_SETS.map((s) => [s.id, { ...s }]));
const players = new Map<string, StartggPlayer>(MOCK_PLAYERS.map((p) => [p.id, { ...p }]));
let activeEventId = MOCK_EVENT.id;

// ── Mock API surface ──────────────────────────────────────────────────────────

export const mockStartgg = {
  // Player lookup
  getPlayerBySlug(slug: string): StartggPlayer | null {
    return [...players.values()].find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ?? null;
  },

  getPlayerById(id: string): StartggPlayer | null {
    return players.get(id) ?? null;
  },

  // Event
  getEvent(_eventId: string): StartggEvent {
    return MOCK_EVENT;
  },

  getActiveEvent(): StartggEvent {
    return MOCK_EVENT;
  },

  // Sets
  getSet(setId: string): StartggSet | null {
    return sets.get(setId) ?? null;
  },

  /** Sets currently CALLED (announced, awaiting play) */
  getCalledSets(): StartggSet[] {
    return [...sets.values()].filter((s) => s.state === SetState.CALLED);
  },

  /** Sets whose prereq sets are COMPLETED → ready to call */
  getReadySets(): StartggSet[] {
    // In the mock, we just return CREATED sets that have both entrants assigned.
    // Real logic: check upstream set winners are populated.
    return [...sets.values()].filter(
      (s) =>
        s.state === SetState.CREATED &&
        s.slots[0].entrant != null &&
        s.slots[1].entrant != null,
    );
  },

  /** Report a set result. Returns the updated set. */
  reportSet(input: ReportSetInput): StartggSet {
    const set = sets.get(input.setId);
    if (!set) throw new Error(`Set ${input.setId} not found`);
    if (set.state === SetState.COMPLETED) throw new Error(`Set ${input.setId} already completed`);

    set.winnerId = input.winnerId;
    set.state = SetState.COMPLETED;
    set.completedAt = Math.floor(Date.now() / 1000);

    sets.set(set.id, set);
    return set;
  },

  /** Call a set (mark as CALLED = announced to players). */
  callSet(setId: string): StartggSet {
    const set = sets.get(setId);
    if (!set) throw new Error(`Set ${setId} not found`);
    set.state = SetState.CALLED;
    sets.set(setId, set);
    return set;
  },

  /** Reset mock state (useful for testing) */
  reset() {
    sets.clear();
    MOCK_SETS.forEach((s) => sets.set(s.id, { ...s }));
  },

  /** Seed active event (for /tournament start) */
  setActiveEvent(eventId: string) {
    activeEventId = eventId;
  },

  getActiveEventId(): string {
    return activeEventId;
  },
};
