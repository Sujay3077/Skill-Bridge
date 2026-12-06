import type {
  Profile,
  RecommendResponse,
  RoadmapResponse,
} from "@/lib/types";

const PREFIX = "skillbridge_v1_";

export const STORAGE_KEYS = {
  profile: `${PREFIX}profile`,
  recommendResult: `${PREFIX}recommendResult`,
  roadmapsByRole: `${PREFIX}roadmapsByRole`,
  progressByRole: `${PREFIX}progressByRole`,
  demoMode: `${PREFIX}demoMode`,
} as const;

export const STORAGE_CHANGE_EVENT = "skillbridge:storage-change";

export type ProgressByRole = Record<string, Record<string, boolean>>;

export interface SkillBridgeSnapshot {
  profile: Profile | null;
  recommendResult: RecommendResponse | null;
  roadmapsByRole: Record<string, RoadmapResponse>;
  progressByRole: ProgressByRole;
  demoMode: boolean;
}

export const EMPTY_SNAPSHOT: SkillBridgeSnapshot = {
  profile: null,
  recommendResult: null,
  roadmapsByRole: {},
  progressByRole: {},
  demoMode: false,
};

function notifyStorageChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  }
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    notifyStorageChange();
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function makeTaskProgressKey(week: number, taskIndex: number): string {
  return `w${week}-t${taskIndex}`;
}

export function getStoredProfile(): Profile | null {
  return readJson<Profile | null>(STORAGE_KEYS.profile, null);
}

export function setStoredProfile(profile: Profile | null): void {
  if (profile === null) {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.profile);
        notifyStorageChange();
      } catch {
        // Ignore
      }
    }
    return;
  }
  writeJson(STORAGE_KEYS.profile, profile);
}

export function getStoredRecommendResult(): RecommendResponse | null {
  return readJson<RecommendResponse | null>(
    STORAGE_KEYS.recommendResult,
    null
  );
}

export function setStoredRecommendResult(
  result: RecommendResponse | null
): void {
  if (result === null) {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.recommendResult);
        notifyStorageChange();
      } catch {
        // Ignore
      }
    }
    return;
  }
  writeJson(STORAGE_KEYS.recommendResult, result);
}

export function getStoredRoadmapsByRole(): Record<string, RoadmapResponse> {
  return readJson<Record<string, RoadmapResponse>>(
    STORAGE_KEYS.roadmapsByRole,
    {}
  );
}

export function setStoredRoadmapForRole(
  roleId: string,
  roadmap: RoadmapResponse
): void {
  const current = getStoredRoadmapsByRole();
  writeJson(STORAGE_KEYS.roadmapsByRole, {
    ...current,
    [roleId]: roadmap,
  });
}

export function clearStoredRoadmapForRole(roleId: string): void {
  const current = getStoredRoadmapsByRole();
  if (!(roleId in current)) return;
  const next = { ...current };
  delete next[roleId];
  writeJson(STORAGE_KEYS.roadmapsByRole, next);
}

export function getStoredProgressByRole(): ProgressByRole {
  return readJson<ProgressByRole>(STORAGE_KEYS.progressByRole, {});
}

export function toggleStoredTaskProgress(
  roleId: string,
  week: number,
  taskIndex: number
): void {
  const current = getStoredProgressByRole();
  const roleProgress = current[roleId] ?? {};
  const taskKey = makeTaskProgressKey(week, taskIndex);
  writeJson(STORAGE_KEYS.progressByRole, {
    ...current,
    [roleId]: {
      ...roleProgress,
      [taskKey]: !roleProgress[taskKey],
    },
  });
}

export function getStoredDemoMode(): boolean {
  return readJson<boolean>(STORAGE_KEYS.demoMode, false);
}

export function setStoredDemoMode(enabled: boolean): void {
  writeJson(STORAGE_KEYS.demoMode, enabled);
}

export function clearStaleAiOutputs(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.recommendResult);
    window.localStorage.removeItem(STORAGE_KEYS.roadmapsByRole);
    window.localStorage.removeItem(STORAGE_KEYS.progressByRole);
    window.localStorage.setItem(STORAGE_KEYS.demoMode, JSON.stringify(false));
    notifyStorageChange();
  } catch {
    // Ignore
  }
}

export function clearAllData(): void {
  if (typeof window === "undefined") return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
    notifyStorageChange();
  } catch {
    // Ignore
  }
}

export function readSnapshot(): SkillBridgeSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  return {
    profile: getStoredProfile(),
    recommendResult: getStoredRecommendResult(),
    roadmapsByRole: getStoredRoadmapsByRole(),
    progressByRole: getStoredProgressByRole(),
    demoMode: getStoredDemoMode(),
  };
}
