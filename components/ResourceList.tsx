"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Code2,
  ExternalLink,
  GraduationCap,
  PlayCircle,
  Search,
} from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { getSkillName } from "@/lib/data";
import type { RoadmapResource } from "@/lib/types";

export interface ResourceListProps {
  resources: RoadmapResource[];
}

function getTypeMeta(type: RoadmapResource["type"]) {
  switch (type) {
    case "docs":
      return {
        label: "Docs",
        Icon: BookOpen,
        badgeVariant: "have" as const,
      };
    case "video":
      return {
        label: "Video",
        Icon: PlayCircle,
        badgeVariant: "tangerine" as const,
      };
    case "course":
      return {
        label: "Course",
        Icon: GraduationCap,
        badgeVariant: "good" as const,
      };
    case "practice":
      return {
        label: "Practice",
        Icon: Code2,
        badgeVariant: "dark" as const,
      };
  }
}

export function ResourceList({ resources }: ResourceListProps) {
  const [selectedSkill, setSelectedSkill] = useState<string>("all");

  const skillOptions = useMemo(() => {
    const unique = Array.from(new Set(resources.map((r) => r.skillId)));
    return unique
      .map((id) => ({ id, name: getSkillName(id) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [resources]);

  const activeSkill =
    selectedSkill === "all" ||
    skillOptions.some((opt) => opt.id === selectedSkill)
      ? selectedSkill
      : "all";

  const filtered =
    activeSkill === "all"
      ? resources
      : resources.filter((r) => r.skillId === activeSkill);

  return (
    <Card variant="dark" padding="lg" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Search-based study leads
          </p>
          <p className="mt-1 text-xs sm:text-sm text-muted-light">
            Curated search prompts — no invented links. Open any prompt in
            Google Search to pick trusted official docs or tutorials.
          </p>
        </div>
        <span className="font-mono text-xs text-muted-light tabular-nums shrink-0">
          {filtered.length} {filtered.length === 1 ? "prompt" : "prompts"}
        </span>
      </div>

      {/* Skill filter pills */}
      {skillOptions.length > 1 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter resources by skill"
        >
          <button
            type="button"
            onClick={() => setSelectedSkill("all")}
            className={`min-h-[44px] rounded-pill px-4 py-2 text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2 ${
              activeSkill === "all"
                ? "bg-tangerine border-tangerine text-ink"
                : "bg-black-soft border-line-dark text-linen hover:border-cotton/40"
            }`}
          >
            All ({resources.length})
          </button>
          {skillOptions.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => setSelectedSkill(skill.id)}
              className={`min-h-[44px] rounded-pill px-4 py-2 text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2 ${
                activeSkill === skill.id
                  ? "bg-tangerine border-tangerine text-ink"
                  : "bg-black-soft border-line-dark text-linen hover:border-cotton/40"
              }`}
            >
              {skill.name}
            </button>
          ))}
        </div>
      )}

      {/* Resource rows */}
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-light py-4">
          No search prompts match the selected skill.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((res, idx) => {
            const { label, Icon, badgeVariant } = getTypeMeta(res.type);
            const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(res.searchKeyword)}`;

            return (
              <a
                key={`${res.skillId}-${res.type}-${idx}`}
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-panel bg-black-soft border border-line-dark p-4 min-h-[44px] transition-all duration-150 hover:-translate-y-0.5 hover:border-tangerine/70 focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={badgeVariant}
                      icon={<Icon className="h-3 w-3" />}
                    >
                      {label}
                    </Badge>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-light">
                      {getSkillName(res.skillId)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-linen group-hover:text-tangerine transition-colors break-words">
                    “{res.searchKeyword}”
                  </p>
                </div>

                <ExternalLink
                  className="h-4 w-4 text-muted-light group-hover:text-tangerine shrink-0 mt-1 transition-colors"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      )}
    </Card>
  );
}
