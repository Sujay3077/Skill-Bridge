import { getSkillById, getSkills } from "@/lib/data";
import type { NormalizedSkill, Profile, SkillLevel } from "@/lib/types";

/**
 * Canonicalizes a raw skill string for deterministic lookup.
 * Preserves "c++" while stripping dots, slashes, hyphens, and extra spaces.
 */
export function canonicalizeSkillTerm(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return "";

  const normalizedPlus = trimmed.replace(/\s*\+\+\s*/g, "++");
  if (normalizedPlus === "c++") {
    return "c++";
  }

  return normalizedPlus
    .replace(/&/g, " ")
    .replace(/[./\\\-_,():;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compactTerm(spaced: string): string {
  if (spaced === "c++") return "c++";
  return spaced.replace(/\s+/g, "");
}

const TERM_TO_SKILL_ID: Map<string, string> = (() => {
  const map = new Map<string, string>();
  const skills = getSkills();

  const register = (term: string, skillId: string) => {
    const spaced = canonicalizeSkillTerm(term);
    if (!spaced) return;
    if (!map.has(spaced)) {
      map.set(spaced, skillId);
    }
    const compact = compactTerm(spaced);
    if (compact && !map.has(compact)) {
      map.set(compact, skillId);
    }
  };

  // Pass 1: exact skill IDs and canonical names take highest precedence
  for (const skill of skills) {
    register(skill.id, skill.id);
    register(skill.name, skill.id);
  }

  // Pass 2: aliases
  for (const skill of skills) {
    for (const alias of skill.aliases) {
      register(alias, skill.id);
    }
  }

  return map;
})();

/**
 * Normalizes a free-text skill label to a canonical skillId, or null if unknown.
 */
export function normalizeSkillText(text: string): string | null {
  const spaced = canonicalizeSkillTerm(text);
  if (!spaced) return null;

  const direct = TERM_TO_SKILL_ID.get(spaced);
  if (direct) return direct;

  const compact = compactTerm(spaced);
  return TERM_TO_SKILL_ID.get(compact) ?? null;
}

/**
 * Builds a skillId -> max level (1 | 2 | 3) map from profile.skills
 * plus optional extraNormalized skills (e.g. from Gemini).
 * Ignores unknown skillIds.
 */
export function buildUserSkillMap(
  profile: Profile,
  extraNormalized: NormalizedSkill[] = []
): Map<string, SkillLevel> {
  const result = new Map<string, SkillLevel>();

  const record = (skillId: string, level: SkillLevel) => {
    if (!getSkillById(skillId)) return;
    const prev = result.get(skillId);
    if (!prev || level > prev) {
      result.set(skillId, level);
    }
  };

  for (const entry of profile.skills) {
    const matchedId = normalizeSkillText(entry.text);
    if (matchedId) {
      record(matchedId, entry.level);
    }
  }

  for (const extra of extraNormalized) {
    record(extra.skillId, extra.level);
  }

  return result;
}
