const CHALLENGE_SUBTASKS_STORAGE_KEY = "cyberlab_challenge_subtasks_v1";

export function loadAllChallengeSubtasks(): Record<number, number[]> {
  try {
    const raw = localStorage.getItem(CHALLENGE_SUBTASKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadChallengeSubtasks(challengeId: number): number[] | null {
  const all = loadAllChallengeSubtasks();
  const entry = all[challengeId];
  return Array.isArray(entry) ? entry : null;
}

export function saveChallengeSubtasks(challengeId: number, completedIndices: number[]): void {
  try {
    const all = loadAllChallengeSubtasks();
    all[challengeId] = Array.from(new Set(completedIndices)).sort((a, b) => a - b);
    localStorage.setItem(CHALLENGE_SUBTASKS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota issues cleanly
  }
}
