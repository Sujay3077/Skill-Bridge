import { Info } from "lucide-react";
import { Badge, Card, LevelBar } from "@/components/ui";
import type { GapItem, GapReport, GapStatus } from "@/lib/types";

function weightLabel(weight: 1 | 2 | 3): string {
  switch (weight) {
    case 3:
      return "Core";
    case 2:
      return "Important";
    case 1:
      return "Helpful";
  }
}

function actionLabel(status: GapStatus): string {
  switch (status) {
    case "missing":
      return "Start from scratch";
    case "partial":
      return "Level up";
    case "have":
      return "Target met";
  }
}

function GroupSection({
  title,
  subtitle,
  items,
  status,
}: {
  title: string;
  subtitle: string;
  items: GapItem[];
  status: GapStatus;
}) {
  if (items.length === 0) return null;

  const borderAccent: Record<GapStatus, string> = {
    missing: "border-l-4 border-l-status-missing",
    partial: "border-l-4 border-l-status-partial",
    have: "border-l-4 border-l-status-have",
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h3 className="font-display text-2xl sm:text-3xl tracking-[0.015em] text-linen uppercase">
            {title}
          </h3>
          <Badge variant={status}>{items.length}</Badge>
        </div>
        <p className="text-xs text-muted-light">{subtitle}</p>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => (
          <Card
            key={item.skillId}
            variant="dark"
            padding="sm"
            className={borderAccent[status]}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-linen">
                    {item.skillName}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-pill bg-black-soft border border-line-dark text-cotton uppercase">
                    {weightLabel(item.weight)} (w{item.weight})
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted-light">
                  {actionLabel(status)} · {item.skillId}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <LevelBar
                  current={item.userLevel}
                  required={item.requiredLevel}
                />
                <Badge variant={status}>{status}</Badge>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function GapList({ gapReport }: { gapReport: GapReport }) {
  return (
    <div className="space-y-8">
      {gapReport.unmatchedUserSkills.length > 0 && (
        <Card variant="elevated" padding="sm">
          <div className="flex items-start gap-2.5">
            <Info
              className="h-4 w-4 text-cotton shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-linen">
                Custom profile skills kept for AI context (not directly in this
                role&apos;s benchmark):
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {gapReport.unmatchedUserSkills.map((raw, idx) => (
                  <span
                    key={`${raw}-${idx}`}
                    className="inline-flex items-center rounded-pill border border-line-dark bg-black-hole px-2.5 py-0.5 text-[11px] font-mono text-cotton"
                  >
                    {raw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      <GroupSection
        title="Missing Skills"
        subtitle="Highest priority gaps to tackle first"
        items={gapReport.missingItems}
        status="missing"
      />

      <GroupSection
        title="Partial Skills"
        subtitle="You already have a start — build up to the target level"
        items={gapReport.partialItems}
        status="partial"
      />

      <GroupSection
        title="Skills You Have"
        subtitle="Benchmark requirements already met"
        items={gapReport.haveItems}
        status="have"
      />
    </div>
  );
}
