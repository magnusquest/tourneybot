export interface StartggPlayer {
  id: string;
  gamerTag: string;
  slug: string;
  prefix?: string;
}

export interface StartggSet {
  id: string;
  identifier: string; // e.g. "A1", "W1" etc
  state: SetState;
  round: number;
  fullRoundText: string;
  bestOf: number;
  slots: SetSlot[];
  winnerId?: string;
  completedAt?: number;
  station?: number;
}

export interface SetSlot {
  slotIndex: number;
  entrant?: StartggEntrant;
  score?: number;
}

export interface StartggEntrant {
  id: string;
  name: string;
  participants: StartggParticipant[];
}

export interface StartggParticipant {
  playerId: string;
  gamerTag: string;
  prefix?: string;
}

export interface StartggEvent {
  id: string;
  name: string;
  slug: string;
  state: EventState;
  numEntrants: number;
  phases: StartggPhase[];
}

export interface StartggPhase {
  id: string;
  name: string;
  bracketType: string;
  numSeeds: number;
  phaseGroups: StartggPhaseGroup[];
}

export interface StartggPhaseGroup {
  id: string;
  displayIdentifier: string;
  sets: StartggSet[];
}

export enum SetState {
  CREATED = 1,
  ACTIVE = 2,
  COMPLETED = 3,
  CALLED = 6,
}

export enum EventState {
  CREATED = 1,
  ACTIVE = 2,
  COMPLETED = 3,
}

export interface ReportSetInput {
  setId: string;
  winnerId: string;
  gameData?: GameData[];
}

export interface GameData {
  winnerId: string;
  gameNum: number;
}
