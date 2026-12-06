import { NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { z } from "zod";
import { getRoleById, getSkillById, getSkillName } from "@/lib/data";
import { computeGaps } from "@/lib/gap";
import { GeminiAppError, generateJSON } from "@/lib/gemini";
import {
  NormalizedSkillSchema,
  ProfileSchema,
  RoadmapResponseSchema,
  type ApiErrorResponse,
  type GapReport,
  type Profile,
  type RoadmapProject,
  type RoadmapResource,
  type RoadmapResponse,
  type RoadmapWeek,
} from "@/lib/types";

const RoadmapRequestSchema = z.object({
  profile: ProfileSchema,
  roleId: z.string().trim().min(1, "roleId is required"),
  normalizedSkills: z.array(NormalizedSkillSchema).optional().default([]),
});

const RawRoadmapSchema = z.object({
  summary: z.string().trim().min(1),
  weeks: z
    .array(
      z.object({
        week: z.number().int().min(1),
        goal: z.string().trim().min(1),
        skillsFocus: z.array(z.string().min(1)).min(1),
        tasks: z.array(z.string().trim().min(1)).min(1).max(6),
        hours: z.number().min(0.5),
        deliverable: z.string().trim().min(1),
      })
    )
    .min(1),
  projects: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        difficulty: z.enum(["beginner", "intermediate", "capstone"]),
        skillsCovered: z.array(z.string().min(1)).min(1),
        description: z.string().trim().min(1),
        outcome: z.string().trim().min(1),
      })
    )
    .min(1)
    .max(4),
  resources: z.array(
    z.object({
      skillId: z.string().min(1),
      type: z.enum(["docs", "video", "course", "practice"]),
      searchKeyword: z.string().trim().min(1),
    })
  ),
  assumptions: z.array(z.string().trim().min(1)),
});

function buildGeminiRoadmapSchema(
  weeks: number,
  hoursPerWeek: number,
  targetSkillIds: string[]
): Schema {
  return {
    type: Type.OBJECT,
    required: ["summary", "weeks", "projects", "resources", "assumptions"],
    properties: {
      summary: { type: Type.STRING },
      weeks: {
        type: Type.ARRAY,
        minItems: String(weeks),
        maxItems: String(weeks),
        items: {
          type: Type.OBJECT,
          required: [
            "week",
            "goal",
            "skillsFocus",
            "tasks",
            "hours",
            "deliverable",
          ],
          properties: {
            week: { type: Type.INTEGER, minimum: 1, maximum: weeks },
            goal: { type: Type.STRING },
            skillsFocus: {
              type: Type.ARRAY,
              minItems: "1",
              items: {
                type: Type.STRING,
                format: "enum",
                enum: targetSkillIds,
              },
            },
            tasks: {
              type: Type.ARRAY,
              minItems: "3",
              maxItems: "5",
              items: { type: Type.STRING },
            },
            hours: { type: Type.NUMBER, minimum: 1, maximum: hoursPerWeek },
            deliverable: { type: Type.STRING },
          },
        },
      },
      projects: {
        type: Type.ARRAY,
        minItems: "2",
        maxItems: "3",
        items: {
          type: Type.OBJECT,
          required: [
            "title",
            "difficulty",
            "skillsCovered",
            "description",
            "outcome",
          ],
          properties: {
            title: { type: Type.STRING },
            difficulty: {
              type: Type.STRING,
              format: "enum",
              enum: ["beginner", "intermediate", "capstone"],
            },
            skillsCovered: {
              type: Type.ARRAY,
              minItems: "1",
              items: {
                type: Type.STRING,
                format: "enum",
                enum: targetSkillIds,
              },
            },
            description: { type: Type.STRING },
            outcome: { type: Type.STRING },
          },
        },
      },
      resources: {
        type: Type.ARRAY,
        minItems: "1",
        items: {
          type: Type.OBJECT,
          required: ["skillId", "type", "searchKeyword"],
          properties: {
            skillId: {
              type: Type.STRING,
              format: "enum",
              enum: targetSkillIds,
            },
            type: {
              type: Type.STRING,
              format: "enum",
              enum: ["docs", "video", "course", "practice"],
            },
            searchKeyword: { type: Type.STRING },
          },
        },
      },
      assumptions: {
        type: Type.ARRAY,
        minItems: "2",
        maxItems: "4",
        items: { type: Type.STRING },
      },
    },
  };
}

function stripUrls(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bwww\.\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function filterValidSkillIds(
  ids: string[],
  fallbackSkillId: string
): string[] {
  const valid = Array.from(
    new Set(ids.filter((id) => Boolean(getSkillById(id))))
  );
  return valid.length > 0 ? valid : [fallbackSkillId];
}

function clampTasks(tasks: string[], fallbackSkillName: string): string[] {
  const cleaned = tasks
    .map(stripUrls)
    .filter((t) => t.length > 0)
    .slice(0, 5);

  const fallbacks = [
    `Review core ${fallbackSkillName} concepts and official documentation.`,
    `Complete a small hands-on practice exercise applying ${fallbackSkillName}.`,
    `Document key takeaways and edge cases tested this week.`,
  ];

  let idx = 0;
  while (cleaned.length < 3 && idx < fallbacks.length) {
    cleaned.push(fallbacks[idx]);
    idx += 1;
  }
  return cleaned;
}

function postProcessRoadmap(
  raw: z.infer<typeof RawRoadmapSchema>,
  profile: Profile,
  gapReport: GapReport
): RoadmapResponse {
  const prioritySkills =
    gapReport.gapItems.length > 0 ? gapReport.gapItems : gapReport.items;
  const topSkillId = prioritySkills[0]?.skillId ?? "problem-solving";

  const assumptions = raw.assumptions
    .map(stripUrls)
    .filter((a) => a.length > 0)
    .slice(0, 4);

  const sortedRawWeeks = [...raw.weeks].sort((a, b) => a.week - b.week);
  const weeks: RoadmapWeek[] = sortedRawWeeks
    .slice(0, profile.weeks)
    .map((w, idx) => {
      const skillsFocus = filterValidSkillIds(w.skillsFocus, topSkillId);
      const primarySkillName = getSkillName(skillsFocus[0]);
      const clampedHours = Math.min(
        Math.max(Math.round(w.hours * 10) / 10, 1),
        profile.hoursPerWeek
      );

      return {
        week: idx + 1,
        goal:
          stripUrls(w.goal) ||
          `Build practical confidence in ${primarySkillName}.`,
        skillsFocus,
        tasks: clampTasks(w.tasks, primarySkillName),
        hours: clampedHours,
        deliverable:
          stripUrls(w.deliverable) ||
          `Completed practice module and notes for ${primarySkillName}.`,
      };
    });

  let appendedFallbackWeeks = false;
  while (weeks.length < profile.weeks) {
    appendedFallbackWeeks = true;
    const weekNumber = weeks.length + 1;
    const focusSlice = prioritySkills
      .slice(0, 2)
      .map((item) => item.skillId);
    const focusIds = focusSlice.length > 0 ? focusSlice : [topSkillId];
    const focusNames = focusIds.map(getSkillName).join(" and ");

    weeks.push({
      week: weekNumber,
      goal: `Consolidate ${focusNames} through capstone polish and review.`,
      skillsFocus: focusIds,
      tasks: [
        `Review earlier deliverables covering ${focusNames} and close rough edges.`,
        `Write verification tests or a structured checklist for your capstone project.`,
        `Summarize architecture choices and key lessons in a concise README.`,
      ],
      hours: Math.min(profile.hoursPerWeek, 8),
      deliverable: `Reviewed capstone milestone demonstrating ${focusNames}.`,
    });
  }

  if (appendedFallbackWeeks) {
    assumptions.push(
      "Added consolidation week(s) automatically so the plan spans your full selected timeline."
    );
  }

  const projects: RoadmapProject[] = raw.projects.slice(0, 3).map((proj, idx) => {
    const skillsCovered = filterValidSkillIds(proj.skillsCovered, topSkillId);
    const title = stripUrls(proj.title) || `Applied Project ${idx + 1}`;
    return {
      title,
      difficulty: proj.difficulty,
      skillsCovered,
      description:
        stripUrls(proj.description) ||
        `Hands-on build practicing ${skillsCovered.map(getSkillName).join(", ")}.`,
      outcome:
        stripUrls(proj.outcome) ||
        `Demonstrates applied competency in ${skillsCovered.map(getSkillName).join(", ")}.`,
    };
  });

  if (projects.length < 2) {
    const fallbackSkills = prioritySkills.slice(0, 2).map((g) => g.skillId);
    const covered = fallbackSkills.length > 0 ? fallbackSkills : [topSkillId];
    projects.push({
      title: `${gapReport.role.title} Capstone Build`,
      difficulty: "capstone",
      skillsCovered: covered,
      description: `Build an end-to-end portfolio artifact applying ${covered.map(getSkillName).join(", ")}.`,
      outcome: `Provides concrete proof of your ${gapReport.role.title} preparation.`,
    });
  }

  const resources: RoadmapResource[] = raw.resources
    .filter((res) => Boolean(getSkillById(res.skillId)))
    .map((res) => {
      const cleanedKeyword = stripUrls(res.searchKeyword);
      return {
        skillId: res.skillId,
        type: res.type,
        searchKeyword:
          cleanedKeyword || `${getSkillName(res.skillId)} ${res.type} guide`,
      };
    });

  if (resources.length === 0) {
    resources.push({
      skillId: topSkillId,
      type: "docs",
      searchKeyword: `${getSkillName(topSkillId)} official documentation`,
    });
  }

  if (assumptions.length === 0) {
    assumptions.push(
      `Paced for up to ${profile.hoursPerWeek} study hours per week across ${profile.weeks} weeks.`
    );
  }

  return RoadmapResponseSchema.parse({
    summary:
      stripUrls(raw.summary) ||
      `${profile.weeks}-week roadmap for ${gapReport.role.title} at ${profile.hoursPerWeek} hours/week.`,
    weeks,
    projects,
    resources,
    assumptions,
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

  const parsedReq = RoadmapRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    const message =
      parsedReq.error.issues[0]?.message ?? "Invalid roadmap request payload.";
    return NextResponse.json(
      { error: message, code: "INVALID_INPUT" } satisfies ApiErrorResponse,
      { status: 400 }
    );
  }

  const { profile, roleId, normalizedSkills } = parsedReq.data;
  const role = getRoleById(roleId);
  if (!role) {
    return NextResponse.json(
      { error: `Unknown roleId: ${roleId}`, code: "INVALID_INPUT" } satisfies ApiErrorResponse,
      { status: 400 }
    );
  }

  // Recompute gaps server-side deterministically
  const gapReport = computeGaps(profile, roleId, normalizedSkills);
  const isFullReadiness = gapReport.gapItems.length === 0;
  const targetRows = isFullReadiness ? gapReport.items : gapReport.gapItems;
  const targetSkillIds = targetRows.map((g) => g.skillId);

  const systemInstruction = [
    "You are SkillBridge, a pragmatic curriculum designer building a realistic, time-bound learning roadmap.",
    "Rules you must strictly follow:",
    isFullReadiness
      ? "- The learner already meets all required skills (100% indicative readiness). Design an advanced mastery, system architecture, and portfolio capstone roadmap targeting the role's highest-weight required skills."
      : "- Cover ONLY the supplied gap skills, addressing highest-weight and largest-gap skills in earlier weeks.",
    `- Generate EXACTLY ${profile.weeks} weeks numbered 1 through ${profile.weeks}.`,
    `- Each week MUST have: concrete goal, skillsFocus (ONLY valid supplied skillIds), 3 to 5 actionable tasks, estimated hours <= ${profile.hoursPerWeek}, and 1 tangible deliverable.`,
    "- Include 2 to 3 portfolio projects progressing from beginner/intermediate to capstone, listing exact covered skillIds.",
    "- Resources: ONLY { skillId, type ('docs'|'video'|'course'|'practice'), searchKeyword }. STRICTLY NO URLs, NO domain links, NO invented course links, NO paid course promises.",
    "- Include 2 to 4 transparent assumptions (e.g., pacing, prerequisite review, self-study assumptions).",
    "- No job guarantees or salary promises.",
  ].join("\n");

  const prompt = [
    "LEARNER PROFILE SUMMARY:",
    JSON.stringify(
      {
        name: profile.name || "Learner",
        interests: profile.interests,
        goal: profile.goal,
        weeks: profile.weeks,
        hoursPerWeek: profile.hoursPerWeek,
      },
      null,
      2
    ),
    "",
    "SELECTED ROLE:",
    JSON.stringify(
      {
        id: role.id,
        title: role.title,
        tagline: role.tagline,
        summary: role.summary,
      },
      null,
      2
    ),
    "",
    isFullReadiness
      ? "ALL BENCHMARK SKILLS MET (100% INDICATIVE READINESS — TARGET FOR MASTERY & CAPSTONE):"
      : "SERVER-COMPUTED SKILL GAPS (sorted by weight DESC, then gap size DESC):",
    JSON.stringify(targetRows, null, 2),
  ].join("\n");

  try {
    const rawResult = await generateJSON({
      systemInstruction,
      prompt,
      responseSchema: buildGeminiRoadmapSchema(
        profile.weeks,
        profile.hoursPerWeek,
        targetSkillIds
      ),
      zodSchema: RawRoadmapSchema,
      temperature: 0.35,
    });

    const sanitized = postProcessRoadmap(rawResult, profile, gapReport);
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
        error: "Unexpected error generating roadmap.",
        code: "UNKNOWN",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
