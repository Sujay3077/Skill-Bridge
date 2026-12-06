import rolesJson from "@/data/roles.json";
import skillsJson from "@/data/skills.json";
import type { Role, Skill } from "@/lib/types";

const SKILLS: Skill[] = skillsJson as Skill[];
const ROLES: Role[] = rolesJson as Role[];

const SKILL_MAP = new Map<string, Skill>(
  SKILLS.map((skill) => [skill.id, skill])
);

const ROLE_MAP = new Map<string, Role>(ROLES.map((role) => [role.id, role]));

export const INTEREST_OPTIONS = [
  "Web",
  "Data",
  "Design",
  "Security",
  "AI",
  "Cloud",
  "Mobile",
  "Games",
  "Backend",
  "Systems",
] as const;

export function getSkills(): Skill[] {
  return SKILLS;
}

export function getRoles(): Role[] {
  return ROLES;
}

export function getSkillById(id: string): Skill | undefined {
  return SKILL_MAP.get(id);
}

export function getRoleById(id: string): Role | undefined {
  return ROLE_MAP.get(id);
}

export function getSkillName(id: string): string {
  return SKILL_MAP.get(id)?.name ?? id;
}
