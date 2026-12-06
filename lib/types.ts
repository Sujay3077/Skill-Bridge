import { z } from "zod";

export const SkillLevelSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type SkillLevel = z.infer<typeof SkillLevelSchema>;

export const SkillWeightSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type SkillWeight = z.infer<typeof SkillWeightSchema>;

export const SkillCategorySchema = z.enum([
  "web",
  "backend",
  "data",
  "ai",
  "design",
  "devops",
  "security",
  "core",
  "mobile",
]);
export type SkillCategory = z.infer<typeof SkillCategorySchema>;

export const SkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: SkillCategorySchema,
  aliases: z.array(z.string().min(1)),
});
export type Skill = z.infer<typeof SkillSchema>;

export const RoleRequiredSkillSchema = z.object({
  skillId: z.string().min(1),
  level: SkillLevelSchema,
  weight: SkillWeightSchema,
});
export type RoleRequiredSkill = z.infer<typeof RoleRequiredSkillSchema>;

export const RoleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  typicalWork: z.array(z.string().min(1)).min(1),
  requiredSkills: z.array(RoleRequiredSkillSchema).min(6).max(9),
});
export type Role = z.infer<typeof RoleSchema>;

export const ProfileSkillInputSchema = z.object({
  text: z.string().trim().min(1, "Skill name is required").max(80),
  level: SkillLevelSchema,
});
export type ProfileSkillInput = z.infer<typeof ProfileSkillInputSchema>;

export const ProfileSchema = z.object({
  name: z.string().trim().max(80).optional(),
  interests: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "Select at least one interest"),
  skills: z.array(ProfileSkillInputSchema),
  goal: z
    .string()
    .trim()
    .min(5, "Career goal must be at least 5 characters")
    .max(400, "Career goal must be 400 characters or fewer"),
  weeks: z.union([z.literal(4), z.literal(8), z.literal(12)]),
  hoursPerWeek: z.number().int().min(3).max(30),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const NormalizedSkillSchema = z.object({
  skillId: z.string().min(1),
  level: SkillLevelSchema,
});
export type NormalizedSkill = z.infer<typeof NormalizedSkillSchema>;

export const FitLabelSchema = z.enum(["Strong", "Good", "Stretch"]);
export type FitLabel = z.infer<typeof FitLabelSchema>;

export const RecommendationItemSchema = z.object({
  roleId: z.string().min(1),
  fitLabel: FitLabelSchema,
  fitReasons: z.array(z.string().trim().min(1)).min(2).max(3),
  watchOuts: z.array(z.string().trim().min(1)).min(1).max(2),
});
export type RecommendationItem = z.infer<typeof RecommendationItemSchema>;

export const RecommendResponseSchema = z.object({
  recommendations: z.array(RecommendationItemSchema).length(3),
  normalizedSkills: z.array(NormalizedSkillSchema),
});
export type RecommendResponse = z.infer<typeof RecommendResponseSchema>;

export const RoadmapWeekSchema = z.object({
  week: z.number().int().min(1),
  goal: z.string().trim().min(1),
  skillsFocus: z.array(z.string().min(1)).min(1),
  tasks: z.array(z.string().trim().min(1)).min(3).max(5),
  hours: z.number().min(1),
  deliverable: z.string().trim().min(1),
});
export type RoadmapWeek = z.infer<typeof RoadmapWeekSchema>;

export const RoadmapProjectSchema = z.object({
  title: z.string().trim().min(1),
  difficulty: z.enum(["beginner", "intermediate", "capstone"]),
  skillsCovered: z.array(z.string().min(1)).min(1),
  description: z.string().trim().min(1),
  outcome: z.string().trim().min(1),
});
export type RoadmapProject = z.infer<typeof RoadmapProjectSchema>;

export const RoadmapResourceSchema = z.object({
  skillId: z.string().min(1),
  type: z.enum(["docs", "video", "course", "practice"]),
  searchKeyword: z.string().trim().min(1),
});
export type RoadmapResource = z.infer<typeof RoadmapResourceSchema>;

export const RoadmapResponseSchema = z.object({
  summary: z.string().trim().min(1),
  weeks: z.array(RoadmapWeekSchema).min(1),
  projects: z.array(RoadmapProjectSchema).min(2).max(3),
  resources: z.array(RoadmapResourceSchema),
  assumptions: z.array(z.string().trim().min(1)),
});
export type RoadmapResponse = z.infer<typeof RoadmapResponseSchema>;

export type GapStatus = "have" | "partial" | "missing";

export interface GapItem {
  skillId: string;
  skillName: string;
  userLevel: 0 | SkillLevel;
  requiredLevel: SkillLevel;
  weight: SkillWeight;
  status: GapStatus;
  gap: number;
}

export interface GapReport {
  role: Role;
  readiness: number;
  counts: {
    have: number;
    partial: number;
    missing: number;
    total: number;
  };
  items: GapItem[];
  haveItems: GapItem[];
  partialItems: GapItem[];
  missingItems: GapItem[];
  gapItems: GapItem[];
  unmatchedUserSkills: string[];
}

export type ApiErrorCode =
  | "NO_KEY"
  | "RATE_LIMIT"
  | "BAD_OUTPUT"
  | "INVALID_INPUT"
  | "TIMEOUT"
  | "UNKNOWN";

export interface ApiErrorResponse {
  error: string;
  code: ApiErrorCode;
}
