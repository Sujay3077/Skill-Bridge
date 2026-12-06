import { getSkillName } from "@/lib/data";
import { makeTaskProgressKey } from "@/lib/storage";
import type { GapReport, Profile, RoadmapResponse, Role } from "@/lib/types";

export interface RoadmapMarkdownInput {
  profile: Profile;
  role: Role;
  gapReport: GapReport;
  roadmap: RoadmapResponse;
  progressMap: Record<string, boolean>;
  projectedReadiness?: number | null;
  generatedDate?: string;
}

const LEVEL_NAMES: Record<0 | 1 | 2 | 3, string> = {
  0: "None (0/3)",
  1: "Beginner (1/3)",
  2: "Intermediate (2/3)",
  3: "Comfortable (3/3)",
};

const WEIGHT_NAMES: Record<1 | 2 | 3, string> = {
  3: "Core",
  2: "Important",
  1: "Helpful",
};

const STATUS_NAMES: Record<"have" | "partial" | "missing", string> = {
  have: "Have",
  partial: "Partial",
  missing: "Missing",
};

export function roadmapToMarkdown({
  profile,
  role,
  gapReport,
  roadmap,
  progressMap,
  projectedReadiness,
  generatedDate = new Date().toISOString().slice(0, 10),
}: RoadmapMarkdownInput): string {
  const lines: string[] = [];

  lines.push(`# SkillBridge Roadmap — ${role.title}`);
  lines.push("");
  lines.push(`**Generated:** ${generatedDate}`);
  lines.push(
    `**Estimated readiness (indicative):** ${gapReport.readiness}% (${gapReport.counts.have} have · ${gapReport.counts.partial} partial · ${gapReport.counts.missing} missing)`
  );
  if (
    typeof projectedReadiness === "number" &&
    projectedReadiness > gapReport.readiness
  ) {
    lines.push(
      `**Projected readiness from completed weeks (indicative):** ${projectedReadiness}%`
    );
  }
  lines.push("");

  lines.push("## Profile Summary");
  lines.push("");
  if (profile.name) {
    lines.push(`- **Learner:** ${profile.name}`);
  }
  lines.push(`- **Interests:** ${profile.interests.join(", ")}`);
  lines.push(`- **Goal:** ${profile.goal}`);
  lines.push(
    `- **Study Schedule:** ${profile.weeks} weeks · ${profile.hoursPerWeek} hrs/week (${profile.weeks * profile.hoursPerWeek} total study hours)`
  );
  lines.push("");

  lines.push("## Plan Overview");
  lines.push("");
  lines.push(roadmap.summary);
  lines.push("");

  lines.push("## Skill Gap Breakdown");
  lines.push("");
  lines.push("| Skill | Status | Current | Required | Priority |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const item of gapReport.items) {
    lines.push(
      `| ${item.skillName} | ${STATUS_NAMES[item.status]} | ${LEVEL_NAMES[item.userLevel]} | ${LEVEL_NAMES[item.requiredLevel]} | ${WEIGHT_NAMES[item.weight]} |`
    );
  }
  if (gapReport.unmatchedUserSkills.length > 0) {
    lines.push("");
    lines.push(
      `_Other user skills not mapped to ${role.title} requirements:_ ${gapReport.unmatchedUserSkills.join(", ")}`
    );
  }
  lines.push("");

  lines.push(`## ${roadmap.weeks.length}-Week Action Plan`);
  lines.push("");
  for (const wk of roadmap.weeks) {
    const focusNames = wk.skillsFocus.map((id) => getSkillName(id)).join(", ");
    lines.push(`### Week ${wk.week}: ${wk.goal}`);
    lines.push(
      `- **Time Budget:** ${wk.hours} / ${profile.hoursPerWeek} hrs`
    );
    lines.push(`- **Closes Gap:** ${focusNames}`);
    lines.push("");
    wk.tasks.forEach((task, idx) => {
      const checked = Boolean(progressMap[makeTaskProgressKey(wk.week, idx)]);
      lines.push(`- [${checked ? "x" : " "}] ${task}`);
    });
    lines.push("");
    lines.push(`**Deliverable:** ${wk.deliverable}`);
    lines.push("");
  }

  lines.push("## Portfolio Project Ideas");
  lines.push("");
  roadmap.projects.forEach((project, idx) => {
    const covered = project.skillsCovered
      .map((id) => getSkillName(id))
      .join(", ");
    lines.push(
      `### ${idx + 1}. ${project.title} (${project.difficulty.toUpperCase()})`
    );
    lines.push(`- **Skills Covered:** ${covered}`);
    lines.push(`- **Scope:** ${project.description}`);
    lines.push(`- **Portfolio Outcome:** ${project.outcome}`);
    lines.push("");
  });

  lines.push("## Study Resource Search Prompts");
  lines.push("");
  lines.push("_Curated search prompts — zero invented links._");
  lines.push("");
  for (const res of roadmap.resources) {
    lines.push(
      `- **[${res.type.toUpperCase()}] ${getSkillName(res.skillId)}:** \`${res.searchKeyword}\``
    );
  }
  lines.push("");

  if (roadmap.assumptions.length > 0) {
    lines.push("## Assumptions & Scope");
    lines.push("");
    for (const assumption of roadmap.assumptions) {
      lines.push(`- ${assumption}`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push(
    "_AI-generated guidance. Verify with mentors and official sources. Not a guarantee of jobs or outcomes._"
  );

  return lines.join("\n");
}
