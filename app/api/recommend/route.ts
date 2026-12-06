import { NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { z } from "zod";
import { getRoleById, getRoles, getSkillById, getSkillName, getSkills } from "@/lib/data";
import { GeminiAppError, generateJSON } from "@/lib/gemini";
import {
  FitLabelSchema,
  ProfileSchema,
  RecommendResponseSchema,
  SkillLevelSchema,
  type ApiErrorResponse,
  type FitLabel,
  type NormalizedSkill,
  type Profile,
  type RecommendResponse,
  type RecommendationItem,
} from "@/lib/types";

const RawRecommendSchema = z.object({
  recommendations: z
    .array(
      z.object({
        roleId: z.string().min(1),
        fitLabel: FitLabelSchema,
        fitReasons: z.array(z.string().trim().min(1)).min(1).max(5),
        watchOuts: z.array(z.string().trim().min(1)).min(1).max(4),
      })
    )
    .min(1)
    .max(6),
  normalizedSkills: z.array(
    z.object({
      skillId: z.string().min(1),
      level: SkillLevelSchema,
    })
  ),
});

function buildGeminiRecommendSchema(
  roleIds: string[],
  skillIds: string[]
): Schema {
  return {
    type: Type.OBJECT,
    required: ["recommendations", "normalizedSkills"],
    properties: {
      recommendations: {
        type: Type.ARRAY,
        minItems: "3",
        maxItems: "3",
        description:
          "Exactly 3 distinct ranked role recommendations from the supplied roleIds.",
        items: {
          type: Type.OBJECT,
          required: ["roleId", "fitLabel", "fitReasons", "watchOuts"],
          properties: {
            roleId: {
              type: Type.STRING,
              format: "enum",
              enum: roleIds,
            },
            fitLabel: {
              type: Type.STRING,
              format: "enum",
              enum: ["Strong", "Good", "Stretch"],
            },
            fitReasons: {
              type: Type.ARRAY,
              minItems: "2",
              maxItems: "3",
              items: { type: Type.STRING },
            },
            watchOuts: {
              type: Type.ARRAY,
              minItems: "1",
              maxItems: "2",
              items: { type: Type.STRING },
            },
          },
        },
      },
      normalizedSkills: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: ["skillId", "level"],
          properties: {
            skillId: {
              type: Type.STRING,
              format: "enum",
              enum: skillIds,
            },
            level: {
              type: Type.INTEGER,
              minimum: 1,
              maximum: 3,
            },
          },
        },
      },
    },
  };
}

function clampStringList(
  items: string[],
  min: number,
  max: number,
  fallbacks: string[]
): string[] {
  const cleaned = items
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, max);

  let fallbackIdx = 0;
  while (cleaned.length < min && fallbackIdx < fallbacks.length) {
    cleaned.push(fallbacks[fallbackIdx]);
    fallbackIdx += 1;
  }
  return cleaned;
}

function postProcessRecommendations(
  raw: z.infer<typeof RawRecommendSchema>,
  profile: Profile
): RecommendResponse {
  const allRoles = getRoles();
  const seenRoles = new Set<string>();
  const validRecs: RecommendationItem[] = [];

  for (const rec of raw.recommendations) {
    if (seenRoles.has(rec.roleId)) continue;
    const role = getRoleById(rec.roleId);
    if (!role) continue;

    seenRoles.add(rec.roleId);
    validRecs.push({
      roleId: role.id,
      fitLabel: rec.fitLabel,
      fitReasons: clampStringList(rec.fitReasons, 2, 3, [
        `Aligns with your stated interests (${profile.interests.join(", ")}).`,
        `Relevant to your goal: "${profile.goal.slice(0, 80)}".`,
      ]),
      watchOuts: clampStringList(rec.watchOuts, 1, 2, [
        "Review the full skill gap table to verify missing prerequisites.",
      ]),
    });

    if (validRecs.length === 3) break;
  }

  // Deterministic fallback fill if fewer than 3 valid distinct roles remain
  if (validRecs.length < 3) {
    const interestSet = new Set(profile.interests.map((i) => i.toLowerCase()));
    const remaining = allRoles
      .filter((role) => !seenRoles.has(role.id))
      .map((role) => {
        const overlap = role.tags.filter((tag) =>
          interestSet.has(tag.toLowerCase())
        ).length;
        return { role, overlap };
      })
      .sort((a, b) => b.overlap - a.overlap || a.role.title.localeCompare(b.role.title));

    for (const candidate of remaining) {
      if (validRecs.length === 3) break;
      const fitLabel: FitLabel = candidate.overlap > 0 ? "Good" : "Stretch";
      seenRoles.add(candidate.role.id);
      validRecs.push({
        roleId: candidate.role.id,
        fitLabel,
        fitReasons: [
          `Fallback match: role tags (${candidate.role.tags.join(", ")}) overlap with your interests (${profile.interests.join(", ")}).`,
          `Fallback match: ${candidate.role.title} offers a structured pathway toward your ${profile.weeks}-week learning plan.`,
        ],
        watchOuts: [
          "Fallback recommendation — inspect the deterministic skill gap table carefully before committing.",
        ],
      });
    }
  }

  // Filter and deduplicate normalizedSkills (keeping max level per valid skillId)
  const skillLevels = new Map<string, 1 | 2 | 3>();
  for (const entry of raw.normalizedSkills) {
    if (!getSkillById(entry.skillId)) continue;
    const prev = skillLevels.get(entry.skillId);
    if (!prev || entry.level > prev) {
      skillLevels.set(entry.skillId, entry.level);
    }
  }

  const normalizedSkills: NormalizedSkill[] = Array.from(
    skillLevels.entries()
  ).map(([skillId, level]) => ({ skillId, level }));

  return RecommendResponseSchema.parse({
    recommendations: validRecs,
    normalizedSkills,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_INPUT" } satisfies ApiErrorResponse,
      { status: 400 }
    );
  }

  const parsedProfile = ProfileSchema.safeParse(body);
  if (!parsedProfile.success) {
    const message =
      parsedProfile.error.issues[0]?.message ?? "Invalid profile input.";
    return NextResponse.json(
      { error: message, code: "INVALID_INPUT" } satisfies ApiErrorResponse,
      { status: 400 }
    );
  }

  const profile = parsedProfile.data;
  const roles = getRoles();
  const skills = getSkills();
  const roleIds = roles.map((r) => r.id);
  const skillIds = skills.map((s) => s.id);

  const rolesPayload = roles.map((role) => ({
    id: role.id,
    title: role.title,
    tags: role.tags,
    requiredSkills: role.requiredSkills.map((req) => ({
      skillId: req.skillId,
      name: getSkillName(req.skillId),
      level: req.level,
      weight: req.weight,
    })),
  }));

  const skillsPayload = skills.map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
  }));

  const systemInstruction = [
    "You are SkillBridge, a transparent, encouraging career guidance assistant.",
    "Rules you must strictly follow:",
    "- Choose ONLY from the supplied roleIds. Output EXACTLY 3 distinct ranked recommendations (no duplicate roles).",
    "- Map the user's free-text skills to supplied taxonomy skillIds ONLY when genuinely matching, preserving the user's stated level (1, 2, or 3).",
    "- Every fitReason MUST cite something concrete from the user's profile (a specific interest, skill, or stated goal).",
    "- Every watchOut must honestly call out missing/partial skills or pacing considerations.",
    "- Use a plain, honest, encouraging tone. NO job guarantees, NO salary claims, NO invented role requirements, NO URLs.",
  ].join("\n");

  const prompt = [
    "USER PROFILE:",
    JSON.stringify(profile, null, 2),
    "",
    "SUPPLIED ROLES (choose exactly 3 distinct roleId values):",
    JSON.stringify(rolesPayload, null, 2),
    "",
    "SUPPLIED SKILL TAXONOMY (map user skills only when genuinely matching):",
    JSON.stringify(skillsPayload, null, 2),
  ].join("\n");

  try {
    const rawResult = await generateJSON({
      systemInstruction,
      prompt,
      responseSchema: buildGeminiRecommendSchema(roleIds, skillIds),
      zodSchema: RawRecommendSchema,
      temperature: 0.3,
    });

    const sanitized = postProcessRecommendations(rawResult, profile);
    return NextResponse.json(sanitized, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiAppError) {
      return NextResponse.json(
        { error: err.message, code: err.code } satisfies ApiErrorResponse,
        { status: err.status }
      );
    }
    return NextResponse.json(
      {
        error: "Unexpected error generating recommendations.",
        code: "UNKNOWN",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
