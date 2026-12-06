"use client";

import { CheckCircle2, ChevronDown, ChevronUp, Circle } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { getSkillName } from "@/lib/data";
import { makeTaskProgressKey } from "@/lib/storage";
import type { RoadmapWeek } from "@/lib/types";

export interface WeekCardProps {
  week: RoadmapWeek;
  maxHoursPerWeek: number;
  expanded: boolean;
  onToggleExpand: () => void;
  completedMap: Record<string, boolean>;
  onToggleTask: (weekNumber: number, taskIndex: number) => void;
  isActiveWeek?: boolean;
}

export function WeekCard({
  week,
  maxHoursPerWeek,
  expanded,
  onToggleExpand,
  completedMap,
  onToggleTask,
  isActiveWeek = false,
}: WeekCardProps) {
  const doneCount = week.tasks.filter((_, idx) =>
    Boolean(completedMap[makeTaskProgressKey(week.week, idx)])
  ).length;
  const allComplete = week.tasks.length > 0 && doneCount === week.tasks.length;

  const borderClass = allComplete
    ? "border-l-4 border-l-status-have"
    : isActiveWeek
      ? "border-l-4 border-l-tangerine gradient-active-week"
      : "border-l-4 border-l-line-dark";

  return (
    <Card variant="dark" padding="md" className={borderClass}>
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer rounded-input focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="font-display text-2xl sm:text-3xl leading-none text-tangerine">
            WK {String(week.week).padStart(2, "0")}
          </span>

          {allComplete ? (
            <Badge
              variant="have"
              icon={<CheckCircle2 className="h-3 w-3" />}
            >
              Complete
            </Badge>
          ) : isActiveWeek ? (
            <Badge variant="tangerine">Active</Badge>
          ) : (
            <Badge variant="dark">
              {doneCount}/{week.tasks.length} tasks
            </Badge>
          )}

          <span className="font-mono text-xs text-cotton bg-black-soft border border-line-dark px-2.5 py-0.5 rounded-pill tabular-nums">
            {week.hours} / {maxHoursPerWeek} hrs
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <span className="font-mono text-xs text-muted-light tabular-nums">
            {doneCount} of {week.tasks.length} done
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted-light" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-light" aria-hidden="true" />
          )}
        </div>
      </button>

      {/* Week Goal Always Visible */}
      <h3 className="mt-3 font-editorial text-xl sm:text-2xl font-semibold text-linen leading-snug">
        {week.goal}
      </h3>

      {/* Closes Gap Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light mr-1">
          Closes gap:
        </span>
        {week.skillsFocus.map((skillId) => (
          <span
            key={skillId}
            className="inline-flex items-center rounded-pill bg-tangerine/12 border border-tangerine/35 px-2.5 py-0.5 text-[11px] font-semibold text-tangerine"
          >
            {getSkillName(skillId)}
          </span>
        ))}
      </div>

      {/* Expanded Tasks & Deliverable */}
      {expanded && (
        <div className="mt-5 pt-4 border-t border-line-dark space-y-4">
          <ul className="space-y-2">
            {week.tasks.map((task, idx) => {
              const key = makeTaskProgressKey(week.week, idx);
              const checked = Boolean(completedMap[key]);

              return (
                <li key={key}>
                  <label className="flex items-start gap-3 min-h-[44px] rounded-input border border-line-dark bg-black-soft px-3.5 py-2.5 cursor-pointer hover:border-linen/35 transition-colors">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleTask(week.week, idx)}
                      className="sr-only"
                    />
                    <span className="mt-0.5 shrink-0" aria-hidden="true">
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-status-have" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-light" />
                      )}
                    </span>
                    <span
                      className={
                        checked
                          ? "text-xs sm:text-sm text-muted-light line-through leading-relaxed"
                          : "text-xs sm:text-sm text-linen leading-relaxed"
                      }
                    >
                      {task}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="rounded-input border border-line-dark bg-void/70 p-3.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-cotton mb-1">
              Weekly Deliverable
            </p>
            <p className="text-xs sm:text-sm text-linen leading-relaxed">
              {week.deliverable}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
