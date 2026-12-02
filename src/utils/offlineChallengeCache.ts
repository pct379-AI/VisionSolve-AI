import { Challenge, ChallengeCategory, DifficultyLevel, MitreMapping } from "../types/cyber";
import { safeStorage } from "./safeStorage";

export const CHALLENGE_CACHE_NAME = "cyberlab-challenge-descriptions-v1";
const CACHE_INDEX_STORAGE_KEY = "cyberlab_cached_challenge_descriptions_v1";

/**
 * Safe offline representation of a challenge.
 * Sensitive exploit code (solverScript), flags (extractedFlag), raw artifacts,
 * and SOC detection rules are intentionally omitted from offline storage.
 */
export interface CachedChallengeDescription {
  id: number;
  title: string;
  category: ChallengeCategory;
  difficulty: DifficultyLevel;
  points: number;
  description: string;
  scenario: string;
  keyArtifacts: string[];
  mitreTechnique: MitreMapping;
  tags: string[];
  cachedAt: number;
}

export type CachedChallengeMap = Record<number, CachedChallengeDescription>;

export function toSafeCachedDescription(challenge: Challenge): CachedChallengeDescription {
  return {
    id: challenge.id,
    title: challenge.title,
    category: challenge.category,
    difficulty: challenge.difficulty,
    points: challenge.points,
    description: challenge.description,
    scenario: challenge.scenario,
    keyArtifacts: challenge.keyArtifacts || [],
    mitreTechnique: challenge.mitreTechnique,
    tags: challenge.tags || [],
    cachedAt: Date.now()
  };
}

export function getCachedChallengeMap(): CachedChallengeMap {
  try {
    const raw = safeStorage.getItem(CACHE_INDEX_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed as CachedChallengeMap;
    }
  } catch {
    // ignore corrupted cache metadata
  }
  return {};
}

function saveCachedChallengeMap(map: CachedChallengeMap): void {
  try {
    safeStorage.setItem(CACHE_INDEX_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage limits
  }
}

async function writeToCacheStorage(entry: CachedChallengeDescription): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const cache = await window.caches.open(CHALLENGE_CACHE_NAME);
    const url = `/offline-cache/challenges/${entry.id}.json`;
    const response = new Response(JSON.stringify(entry), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "X-CyberLab-Cache": "description-only"
      }
    });
    await cache.put(url, response);
  } catch {
    // Ignore Cache API errors in restricted contexts
  }
}

/**
 * Caches a challenge's non-sensitive description & MITRE metadata for offline reading.
 */
export async function cacheChallengeDescription(challenge: Challenge): Promise<CachedChallengeMap> {
  const current = getCachedChallengeMap();
  const entry = toSafeCachedDescription(challenge);
  const next: CachedChallengeMap = {
    ...current,
    [challenge.id]: entry
  };
  saveCachedChallengeMap(next);
  await writeToCacheStorage(entry);
  return next;
}

/**
 * Seeds cache on first online session for previously solved challenges so
 * offline users always have relevant challenge descriptions available.
 */
export async function seedInitialCachedChallenges(
  allChallenges: Challenge[],
  initialIds: number[]
): Promise<CachedChallengeMap> {
  const existingRaw = safeStorage.getItem(CACHE_INDEX_STORAGE_KEY);
  const existing = getCachedChallengeMap();

  if (existingRaw && Object.keys(existing).length > 0) {
    return existing;
  }

  const next: CachedChallengeMap = { ...existing };
  const toSeed = allChallenges.filter(c => initialIds.includes(c.id));

  for (const chal of toSeed) {
    const entry = toSafeCachedDescription(chal);
    next[chal.id] = entry;
    await writeToCacheStorage(entry);
  }

  saveCachedChallengeMap(next);
  return next;
}

export function isChallengeCachedOffline(id: number, cachedMap?: CachedChallengeMap): boolean {
  const map = cachedMap ?? getCachedChallengeMap();
  return Boolean(map[id]);
}

export function getCachedChallengeCount(cachedMap?: CachedChallengeMap): number {
  const map = cachedMap ?? getCachedChallengeMap();
  return Object.keys(map).length;
}
