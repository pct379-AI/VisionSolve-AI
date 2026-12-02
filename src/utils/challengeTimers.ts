export interface ChallengeTimerRecord {
  elapsedSeconds: number;
  solvedInSeconds?: number;
  isPaused: boolean;
  updatedAt: number;
}

const CHALLENGE_TIMERS_STORAGE_KEY = "cyberlab_per_challenge_timers_v1";

export function formatChallengeDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function loadAllChallengeTimers(): Record<number, ChallengeTimerRecord> {
  try {
    const raw = localStorage.getItem(CHALLENGE_TIMERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadChallengeTimer(challengeId: number): ChallengeTimerRecord | null {
  const all = loadAllChallengeTimers();
  return all[challengeId] ?? null;
}

export function saveChallengeTimer(
  challengeId: number,
  record: ChallengeTimerRecord
): void {
  try {
    const all = loadAllChallengeTimers();
    all[challengeId] = record;
    localStorage.setItem(CHALLENGE_TIMERS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota issues cleanly
  }
}
