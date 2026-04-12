/**
 * start.gg API client.
 * When STARTGG_USE_MOCK=false, swap mock calls for real GraphQL requests here.
 */

import { config } from '../config';
import { mockStartgg } from './mock';
import type {
  StartggPlayer,
  StartggSet,
  StartggEvent,
  ReportSetInput,
} from './types';

// ── Real GraphQL queries (stubbed) ────────────────────────────────────────────

const STARTGG_API = 'https://api.start.gg/gql/alpha';

async function gql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  // TODO: replace mock with real implementation when API key is provided
  throw new Error('Real start.gg API not implemented yet. Set STARTGG_USE_MOCK=true.');
}

// ── Unified client ────────────────────────────────────────────────────────────

export const startgg = {
  async getPlayerBySlug(slug: string): Promise<StartggPlayer | null> {
    if (config.startgg.useMock) return mockStartgg.getPlayerBySlug(slug);
    // TODO: implement real query
    // return gql<...>(QUERY_PLAYER_BY_SLUG, { slug });
    throw new Error('Not implemented');
  },

  async getPlayerById(id: string): Promise<StartggPlayer | null> {
    if (config.startgg.useMock) return mockStartgg.getPlayerById(id);
    throw new Error('Not implemented');
  },

  async getEvent(eventId: string): Promise<StartggEvent> {
    if (config.startgg.useMock) return mockStartgg.getEvent(eventId);
    throw new Error('Not implemented');
  },

  async getActiveEvent(): Promise<StartggEvent> {
    if (config.startgg.useMock) return mockStartgg.getActiveEvent();
    throw new Error('Not implemented');
  },

  async getCalledSets(): Promise<StartggSet[]> {
    if (config.startgg.useMock) return mockStartgg.getCalledSets();
    throw new Error('Not implemented');
  },

  async getReadySets(): Promise<StartggSet[]> {
    if (config.startgg.useMock) return mockStartgg.getReadySets();
    throw new Error('Not implemented');
  },

  async reportSet(input: ReportSetInput): Promise<StartggSet> {
    if (config.startgg.useMock) return mockStartgg.reportSet(input);
    throw new Error('Not implemented');
  },

  async callSet(setId: string): Promise<StartggSet> {
    if (config.startgg.useMock) return mockStartgg.callSet(setId);
    throw new Error('Not implemented');
  },
};
