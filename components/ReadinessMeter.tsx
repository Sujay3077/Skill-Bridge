import { Badge, Card, Meter } from "@/components/ui";
import type { GapReport } from "@/lib/types";

export function ReadinessMeter({ gapReport }: { gapReport: GapReport }) {
  return (
    <Card variant="linen" padding="lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-dark">
            Estimated readiness (indicative)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-5xl sm:text-6xl font-extrabold text-ink leading-none tabular-nums">
              {gapReport.readiness}
            </span>
            <span className="font-sans text-2xl font-bold text-ink">%</span>
          </div>
          <p className="mt-3 text-xs sm:text-sm text-muted-dark max-w-xl leading-relaxed">
            Computed deterministically in code from the supplied{" "}
            <span className="font-mono font-semibold text-ink">
              {gapReport.role.title}
            </span>{" "}
            skill weights and your normalized levels—an indicative guide for
            prioritization, never an employability verdict.
          </p>
        </div>

        <div className="w-full md:w-72 shrink-0 space-y-4">
          <Meter
            value={gapReport.readiness}
            label="Weighted coverage"
            surface="light"
          />

          <div className="flex flex-wrap gap-2">
            <Badge variant="dark" className="tabular-nums">
              {gapReport.counts.have} Have
            </Badge>
            <Badge variant="cotton" className="tabular-nums">
              {gapReport.counts.partial} Partial
            </Badge>
            <span className="inline-flex items-center rounded-pill px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] bg-ink/10 text-ink border border-line-light tabular-nums">
              {gapReport.counts.missing} Missing
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
