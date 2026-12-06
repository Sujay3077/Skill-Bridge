import { getRoleById, getSkillName } from "@/lib/data";
import { buildUserSkillMap, normalizeSkillText } from "@/lib/skills";
import type {
  GapItem,
  GapReport,
  GapStatus,
  NormalizedSkill,
  Profile,
  SkillLevel,
} from "@/lib/types";

function compareGapItems(a: GapItem, b: GapItem): number {
  if (b.weight !== a.weight) {
    return b.weight - a.weight;
  }
  if (b.gap !== a.gap) {
    return b.gap - a.gap;
  }
  return a.skillName.localeCompare(b.skillName);
}

/**
 * Computes a deterministic skill gap report and indicative readiness %
 * for a profile against a benchmark role in data/roles.json.
 */
export function computeGaps(
  profile: Profile,
  roleId: string,
  extraNormalized: NormalizedSkill[] = []
): GapReport {
  const role = getRoleById(roleId);
  if (!role) {
    throw new Error(`Unknown roleId: ${roleId}`);
  }

  const userSkillMap = buildUserSkillMap(profile, extraNormalized);

  const unmatchedUserSkills: string[] = [];
  for (const entry of profile.skills) {
    if (normalizeSkillText(entry.text) === null) {
      unmatchedUserSkills.push(entry.text);
    }
  }

  let weightedProgressSum = 0;
  let totalWeight = 0;

  const items: GapItem[] = role.requiredSkills.map((req) => {
    const userLevel = (userSkillMap.get(req.skillId) ?? 0) as 0 | SkillLevel;
    const status: GapStatus =
      userLevel >= req.level
        ? "have"
        : userLevel > 0
          ? "partial"
          : "missing";

    const ratio = Math.min(userLevel / req.level, 1);
    weightedProgressSum += req.weight * ratio;
    totalWeight += req.weight;

    return {
      skillId: req.skillId,
      skillName: getSkillName(req.skillId),
      userLevel,
      requiredLevel: req.level,
      weight: req.weight,
      status,
      gap: Math.max(0, req.level - userLevel),
    };
  });

  const readiness =
    totalWeight === 0
      ? 0
      : Math.round((100 * weightedProgressSum) / totalWeight);

  const haveItems = items
    .filter((item) => item.status === "have")
    .sort(compareGapItems);
  const partialItems = items
    .filter((item) => item.status === "partial")
    .sort(compareGapItems);
  const missingItems = items
    .filter((item) => item.status === "missing")
    .sort(compareGapItems);
  const gapItems = items
    .filter((item) => item.status !== "have")
    .sort(compareGapItems);

  return {
    role,
    readiness,
    counts: {
      have: haveItems.length,
      partial: partialItems.length,
      missing: missingItems.length,
      total: items.length,
    },
    items: [...items].sort(compareGapItems),
    haveItems,
    partialItems,
    missingItems,
    gapItems,
    unmatchedUserSkills,
  };
}

/**
 * Computes indicative projected readiness when completedSkillIds
 * are elevated by +1 level (capped at each requirement's requiredLevel).
 */
export function computeProjectedReadiness(
  roleId: string,
  baseSkillMap: Map<string, SkillLevel>,
  completedSkillIds: string[]
): number {
  const role = getRoleById(roleId);
  if (!role) {
    throw new Error(`Unknown roleId: ${roleId}`);
  }

  const completedSet = new Set(completedSkillIds);
  let weightedProgressSum = 0;
  let totalWeight = 0;

  for (const req of role.requiredSkills) {
    const baseLevel = baseSkillMap.get(req.skillId) ?? 0;
    const effectiveLevel = completedSet.has(req.skillId)
      ? Math.min(req.level, baseLevel + 1)
      : baseLevel;

    const ratio = Math.min(effectiveLevel / req.level, 1);
    weightedProgressSum += req.weight * ratio;
    totalWeight += req.weight;
  }

  return totalWeight === 0
    ? 0
    : Math.round((100 * weightedProgressSum) / totalWeight);
}
