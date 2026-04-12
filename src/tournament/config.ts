/**
 * Best-of configuration by placing cutoff.
 * Key = minimum placing (top-N) → bestOf format.
 * Example: top 3 = BO5, rest = BO3.
 *
 * Sorted descending so the most specific (smallest top-N) wins first.
 */

export interface BestOfRule {
  topN: number;   // applies when placing <= topN
  bestOf: 3 | 5;
}

export interface TournamentConfig {
  bestOfRules: BestOfRule[];
  defaultBestOf: 3 | 5;
}

// Default config — edit via /config command at runtime
const DEFAULT_CONFIG: TournamentConfig = {
  bestOfRules: [
    { topN: 3, bestOf: 5 }, // GF, LF, WF → BO5
    { topN: 8, bestOf: 3 }, // Top 8 onward → BO3
  ],
  defaultBestOf: 3,
};

let currentConfig: TournamentConfig = { ...DEFAULT_CONFIG, bestOfRules: [...DEFAULT_CONFIG.bestOfRules] };

export function getBestOf(placing: number): 3 | 5 {
  const sorted = [...currentConfig.bestOfRules].sort((a, b) => a.topN - b.topN);
  for (const rule of sorted) {
    if (placing <= rule.topN) return rule.bestOf;
  }
  return currentConfig.defaultBestOf;
}

export function setRule(topN: number, bestOf: 3 | 5): void {
  const existing = currentConfig.bestOfRules.find((r) => r.topN === topN);
  if (existing) {
    existing.bestOf = bestOf;
  } else {
    currentConfig.bestOfRules.push({ topN, bestOf });
  }
}

export function removeRule(topN: number): boolean {
  const before = currentConfig.bestOfRules.length;
  currentConfig.bestOfRules = currentConfig.bestOfRules.filter((r) => r.topN !== topN);
  return currentConfig.bestOfRules.length < before;
}

export function getRules(): BestOfRule[] {
  return [...currentConfig.bestOfRules].sort((a, b) => a.topN - b.topN);
}

export function resetConfig(): void {
  currentConfig = { ...DEFAULT_CONFIG, bestOfRules: [...DEFAULT_CONFIG.bestOfRules] };
}
