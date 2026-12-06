import { Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { getSkillName } from "@/lib/data";
import type { RoadmapProject } from "@/lib/types";

export interface ProjectCardProps {
  project: RoadmapProject;
  index?: number;
}

function difficultyToBadge(difficulty: RoadmapProject["difficulty"]): {
  variant: "have" | "good" | "tangerine";
  label: string;
} {
  switch (difficulty) {
    case "beginner":
      return { variant: "have", label: "Beginner" };
    case "intermediate":
      return { variant: "good", label: "Intermediate" };
    case "capstone":
      return { variant: "tangerine", label: "Capstone" };
  }
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const diff = difficultyToBadge(project.difficulty);
  const indexLabel =
    typeof index === "number"
      ? `PROJECT ${String(index + 1).padStart(2, "0")} //`
      : "PORTFOLIO BUILD";

  return (
    <Card
      variant="dark"
      padding="md"
      hoverable
      className="flex flex-col justify-between h-full"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-tangerine uppercase">
            {indexLabel}
          </span>
          <Badge variant={diff.variant}>{diff.label}</Badge>
        </div>

        <h3 className="font-editorial text-2xl font-semibold text-linen leading-snug">
          {project.title}
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {project.skillsCovered.map((skillId) => (
            <span
              key={skillId}
              className="rounded-pill bg-black-soft border border-line-dark px-2.5 py-0.5 text-[11px] font-medium text-cotton"
            >
              {getSkillName(skillId)}
            </span>
          ))}
        </div>

        <p className="text-sm text-linen/85 leading-relaxed">
          {project.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-line-dark">
        <div className="rounded-panel bg-black-soft border border-line-dark p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-tangerine flex items-center gap-1.5 mb-1">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Portfolio outcome
          </p>
          <p className="text-xs text-cotton leading-relaxed">
            {project.outcome}
          </p>
        </div>
      </div>
    </Card>
  );
}
