import assert from "node:assert/strict";
import demoData from "@/data/demo.json";
import { getRoleById, getRoles, getSkills } from "@/lib/data";
import { roadmapToMarkdown } from "@/lib/export";
import { computeGaps, computeProjectedReadiness } from "@/lib/gap";
import {
  buildUserSkillMap,
  canonicalizeSkillTerm,
  normalizeSkillText,
} from "@/lib/skills";
import {
  ProfileSchema,
  RecommendResponseSchema,
  RoadmapResponseSchema,
  RoleSchema,
  SkillSchema,
  type Profile,
} from "@/lib/types";

let passed = 0;

function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Data Integrity
test("skills.json has ~42 valid skills with unique IDs and all required brief IDs", () => {
  const skills = getSkills();
  assert.ok(skills.length >= 40, `Expected >= 40 skills, got ${skills.length}`);

  const ids = new Set<string>();
  for (const skill of skills) {
    const parsed = SkillSchema.safeParse(skill);
    assert.equal(
      parsed.success,
      true,
      `Invalid skill ${skill.id}: ${parsed.success ? "" : parsed.error.message}`
    );
    assert.equal(ids.has(skill.id), false, `Duplicate skill id: ${skill.id}`);
    ids.add(skill.id);
  }

  const requiredIds = [
    "html-css",
    "javascript",
    "typescript",
    "react",
    "nextjs",
    "nodejs",
    "express",
    "rest-api",
    "sql",
    "mongodb",
    "git",
    "testing",
    "python",
    "pandas",
    "numpy",
    "data-viz",
    "statistics",
    "excel",
    "machine-learning",
    "deep-learning",
    "scikit-learn",
    "figma",
    "ux-research",
    "wireframing",
    "design-systems",
    "linux",
    "docker",
    "ci-cd",
    "cloud-basics",
    "networking",
    "security-basics",
    "owasp",
    "dsa",
    "system-design",
    "java",
    "cpp",
    "flutter",
    "android",
    "communication",
    "problem-solving",
  ];
  for (const reqId of requiredIds) {
    assert.ok(ids.has(reqId), `Missing required skillId: ${reqId}`);
  }
});

test("no colliding aliases, IDs, or names across different skills", () => {
  const skills = getSkills();
  const seen = new Map<string, string>();

  for (const skill of skills) {
    const terms = [skill.id, skill.name, ...skill.aliases];
    for (const term of terms) {
      const spaced = canonicalizeSkillTerm(term);
      const compact = spaced === "c++" ? "c++" : spaced.replace(/\s+/g, "");
      for (const key of new Set([spaced, compact])) {
        if (!key) continue;
        const owner = seen.get(key);
        assert.ok(
          !owner || owner === skill.id,
          `Colliding alias/term "${term}" (key="${key}") between "${owner}" and "${skill.id}"`
        );
        seen.set(key, skill.id);
      }
    }
  }
});

test("roles.json has 8 valid roles with 6-9 existing required skills each", () => {
  const roles = getRoles();
  const skillIds = new Set(getSkills().map((s) => s.id));
  assert.equal(roles.length, 8);

  const expectedRoleIds = [
    "frontend-dev",
    "backend-dev",
    "fullstack-dev",
    "data-analyst",
    "ml-engineer",
    "ui-ux-designer",
    "devops-engineer",
    "cybersecurity-analyst",
  ];

  const seenRoleIds = new Set<string>();
  for (const role of roles) {
    const parsed = RoleSchema.safeParse(role);
    assert.equal(
      parsed.success,
      true,
      `Invalid role ${role.id}: ${parsed.success ? "" : parsed.error.message}`
    );
    assert.equal(
      seenRoleIds.has(role.id),
      false,
      `Duplicate roleId: ${role.id}`
    );
    seenRoleIds.add(role.id);

    assert.ok(
      role.requiredSkills.length >= 6 && role.requiredSkills.length <= 9,
      `Role ${role.id} has ${role.requiredSkills.length} required skills`
    );

    const seenRoleSkills = new Set<string>();
    for (const req of role.requiredSkills) {
      assert.ok(
        skillIds.has(req.skillId),
        `Role ${role.id} references missing skillId: ${req.skillId}`
      );
      assert.equal(
        seenRoleSkills.has(req.skillId),
        false,
        `Role ${role.id} duplicates skillId: ${req.skillId}`
      );
      seenRoleSkills.add(req.skillId);
      assert.ok([1, 2, 3].includes(req.level));
      assert.ok([1, 2, 3].includes(req.weight));
    }
  }

  for (const expectedId of expectedRoleIds) {
    assert.ok(seenRoleIds.has(expectedId), `Missing role: ${expectedId}`);
  }
});

// 2. Normalization
test("normalizeSkillText handles punctuation, casing, C++, and unknown terms", () => {
  assert.equal(normalizeSkillText("ReactJS"), "react");
  assert.equal(normalizeSkillText("react.js"), "react");
  assert.equal(normalizeSkillText("Node"), "nodejs");
  assert.equal(normalizeSkillText("JS"), "javascript");
  assert.equal(normalizeSkillText("py"), "python");
  assert.equal(normalizeSkillText("C++"), "cpp");
  assert.equal(normalizeSkillText("HTML/CSS"), "html-css");
  assert.equal(normalizeSkillText("unknown-tool-xyz"), null);
});

// 3. Gap Math & Schemas
test("ProfileSchema validates valid profile", () => {
  const valid = ProfileSchema.safeParse({
    name: "Alex",
    interests: ["Web", "AI"],
    skills: [{ text: "JS", level: 2 }],
    goal: "Become a junior frontend developer",
    weeks: 8,
    hoursPerWeek: 10,
  });
  assert.equal(valid.success, true);
});

test("computeGaps returns 0% for empty skills", () => {
  const emptyProfile: Profile = {
    interests: ["Web"],
    skills: [],
    goal: "Start learning frontend development",
    weeks: 8,
    hoursPerWeek: 10,
  };
  const report = computeGaps(emptyProfile, "frontend-dev");
  assert.equal(report.readiness, 0);
  assert.equal(report.counts.have, 0);
  assert.equal(report.counts.partial, 0);
  assert.equal(report.counts.missing, report.counts.total);
});

test("computeGaps returns 100% for exact match and caps over-qualified at 100%", () => {
  const role = getRoleById("frontend-dev")!;
  const exactProfile: Profile = {
    interests: ["Web"],
    skills: role.requiredSkills.map((req) => ({
      text: req.skillId,
      level: req.level,
    })),
    goal: "Prepare for frontend developer interviews",
    weeks: 4,
    hoursPerWeek: 12,
  };
  const exactReport = computeGaps(exactProfile, "frontend-dev");
  assert.equal(exactReport.readiness, 100);
  assert.equal(exactReport.counts.have, role.requiredSkills.length);
  assert.equal(exactReport.gapItems.length, 0);

  const overQualified: Profile = {
    ...exactProfile,
    skills: role.requiredSkills.map((req) => ({
      text: req.skillId,
      level: 3,
    })),
  };
  const overReport = computeGaps(overQualified, "frontend-dev");
  assert.equal(overReport.readiness, 100);
});

test("computeGaps handles partial readiness, MAX level precedence, and sort order", () => {
  const profile: Profile = {
    interests: ["Web"],
    skills: [
      { text: "HTML/CSS", level: 2 },
      { text: "js", level: 1 },
      { text: "JavaScript", level: 2 }, // MAX -> 2
      { text: "ReactJS", level: 1 },
      { text: "github", level: 2 },
      { text: "unknown-tool-xyz", level: 2 },
    ],
    goal: "Transition into a frontend developer role",
    weeks: 8,
    hoursPerWeek: 10,
  };

  const skillMap = buildUserSkillMap(profile, [
    { skillId: "react", level: 2 }, // extraNormalized elevates react from 1 -> 2
    { skillId: "not-a-real-skill", level: 3 }, // ignored
  ]);
  assert.equal(skillMap.get("javascript"), 2);
  assert.equal(skillMap.get("react"), 2);
  assert.equal(skillMap.has("not-a-real-skill"), false);

  const report = computeGaps(profile, "frontend-dev", [
    { skillId: "react", level: 2 },
  ]);

  // frontend-dev weights:
  // html-css (req 2, w3): user 2 -> 3
  // javascript (req 3, w3): user 2 -> 2
  // react (req 2, w3): user 2 -> 3
  // typescript (req 2, w3): user 0 -> 0
  // nextjs (req 2, w2): 0
  // rest-api (req 2, w2): 0
  // testing (req 2, w2): 0
  // git (req 2, w2): user 2 -> 2
  // communication (req 2, w1): 0
  // sum = 10 / 21 -> round(100 * 10 / 21) = 48
  assert.equal(report.readiness, 48);
  assert.equal(report.counts.have, 3);
  assert.equal(report.counts.partial, 1);
  assert.equal(report.counts.missing, 5);
  assert.deepEqual(report.unmatchedUserSkills, ["unknown-tool-xyz"]);

  // Top gapItem must be weight 3, gap 2 (typescript), ahead of weight 3, gap 1 (javascript)
  assert.equal(report.gapItems[0]?.skillId, "typescript");
  assert.equal(report.gapItems[1]?.skillId, "javascript");
});

// 4. Projected Readiness
test("computeProjectedReadiness increases on gap completion and caps at 100%", () => {
  const profile: Profile = {
    interests: ["Web"],
    skills: [
      { text: "html-css", level: 2 },
      { text: "javascript", level: 2 },
    ],
    goal: "Grow frontend engineering readiness",
    weeks: 8,
    hoursPerWeek: 10,
  };
  const baseMap = buildUserSkillMap(profile);
  const baseReport = computeGaps(profile, "frontend-dev");

  const projected = computeProjectedReadiness("frontend-dev", baseMap, [
    "typescript",
    "react",
  ]);
  assert.ok(
    projected > baseReport.readiness,
    `Expected projected (${projected}) > base (${baseReport.readiness})`
  );
  assert.ok(projected <= 100);

  const role = getRoleById("frontend-dev")!;
  const fullMap = new Map(
    role.requiredSkills.map((req) => [req.skillId, 3 as const])
  );
  const capped = computeProjectedReadiness(
    "frontend-dev",
    fullMap,
    role.requiredSkills.map((req) => req.skillId)
  );
  assert.equal(capped, 100);
});

// 5. Demo Data Integrity
test("demo.json validates against Profile, RecommendResponse, and RoadmapResponse with zero URLs", () => {
  const skillIds = new Set(getSkills().map((s) => s.id));
  const roleIds = new Set(getRoles().map((r) => r.id));

  const parsedProfile = ProfileSchema.safeParse(demoData.demoProfile);
  assert.equal(
    parsedProfile.success,
    true,
    `Invalid demoProfile: ${parsedProfile.success ? "" : parsedProfile.error.message}`
  );

  const parsedRecommend = RecommendResponseSchema.safeParse(
    demoData.demoRecommend
  );
  assert.equal(
    parsedRecommend.success,
    true,
    `Invalid demoRecommend: ${parsedRecommend.success ? "" : parsedRecommend.error.message}`
  );

  for (const rec of parsedRecommend.data.recommendations) {
    assert.ok(roleIds.has(rec.roleId), `Unknown demo roleId: ${rec.roleId}`);
  }
  for (const norm of parsedRecommend.data.normalizedSkills) {
    assert.ok(
      skillIds.has(norm.skillId),
      `Unknown normalized skillId in demo: ${norm.skillId}`
    );
  }

  assert.ok(
    roleIds.has(demoData.demoRoadmapRoleId),
    `Unknown demoRoadmapRoleId: ${demoData.demoRoadmapRoleId}`
  );

  const parsedRoadmap = RoadmapResponseSchema.safeParse(demoData.demoRoadmap);
  assert.equal(
    parsedRoadmap.success,
    true,
    `Invalid demoRoadmap: ${parsedRoadmap.success ? "" : parsedRoadmap.error.message}`
  );
  assert.equal(
    parsedRoadmap.data.weeks.length,
    parsedProfile.data.weeks,
    `Expected ${parsedProfile.data.weeks} weeks in demoRoadmap`
  );

  for (const wk of parsedRoadmap.data.weeks) {
    assert.ok(
      wk.hours <= parsedProfile.data.hoursPerWeek,
      `Week ${wk.week} hours (${wk.hours}) exceed cap (${parsedProfile.data.hoursPerWeek})`
    );
    for (const sid of wk.skillsFocus) {
      assert.ok(skillIds.has(sid), `Unknown week skillsFocus id: ${sid}`);
    }
  }

  for (const proj of parsedRoadmap.data.projects) {
    for (const sid of proj.skillsCovered) {
      assert.ok(skillIds.has(sid), `Unknown project skillsCovered id: ${sid}`);
    }
  }

  for (const res of parsedRoadmap.data.resources) {
    assert.ok(skillIds.has(res.skillId), `Unknown resource skillId: ${res.skillId}`);
  }

  const serializedRoadmap = JSON.stringify(parsedRoadmap.data);
  assert.equal(
    /https?:\/\/|www\./i.test(serializedRoadmap),
    false,
    "demoRoadmap must contain ZERO URLs"
  );
});

test("roadmapToMarkdown reflects checked tasks, gap table, zero URLs, and disclaimer", () => {
  const role = getRoleById(demoData.demoRoadmapRoleId)!;
  const profile = demoData.demoProfile as Profile;
  const gapReport = computeGaps(
    profile,
    role.id,
    demoData.demoRecommend.normalizedSkills as { skillId: string; level: 1 | 2 | 3 }[]
  );
  const md = roadmapToMarkdown({
    profile,
    role,
    gapReport,
    roadmap: demoData.demoRoadmap as unknown as Parameters<
      typeof roadmapToMarkdown
    >[0]["roadmap"],
    progressMap: { "w1-t0": true, "w1-t1": false },
    generatedDate: "2026-12-06",
  });

  assert.ok(md.includes("# SkillBridge Roadmap — Frontend Developer"));
  assert.ok(md.includes(`Estimated readiness (indicative):** ${gapReport.readiness}%`));
  assert.ok(md.includes("- [x] Practice ES6+ array transforms"));
  assert.ok(md.includes("- [ ] Build a responsive accessible component gallery"));
  assert.ok(
    md.includes(
      "AI-generated guidance. Verify with mentors and official sources. Not a guarantee of jobs or outcomes."
    )
  );
  assert.equal(/https?:\/\/|www\./i.test(md), false);
});

console.log(`\nAll ${passed} logic tests passed.`);
