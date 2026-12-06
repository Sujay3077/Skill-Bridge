import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Badge, Button, Card, Meter } from "@/components/ui";
import type { FitLabel, GapReport, Role } from "@/lib/types";

export interface RoleCardProps {
  index: number;
  role: Role;
  gapReport: GapReport;
  fitLabel: FitLabel;
  fitReasons: string[];
  watchOuts: string[];
}

function fitToVariant(fitLabel: FitLabel): "strong" | "good" | "stretch" {
  switch (fitLabel) {
    case "Strong":
      return "strong";
    case "Good":
      return "good";
    case "Stretch":
      return "stretch";
  }
}

export function RoleCard({
  index,
  role,
  gapReport,
  fitLabel,
  fitReasons,
  watchOuts,
}: RoleCardProps) {
  const indexLabel = `${String(index + 1).padStart(2, "0")} //`;
  const topMissing = gapReport.gapItems.slice(0, 3);

  return (
    <Card
      variant="dark"
      padding="md"
      hoverable
      className="flex flex-col justify-between h-full"
    >
      <div className="space-y-4">
        {/* Top Row: Monospace Index + Fit Badge */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tracking-[0.14em] text-tangerine">
            {indexLabel}
          </span>
          <Badge variant={fitToVariant(fitLabel)}>{fitLabel} fit</Badge>
        </div>

        {/* Role Title & Tagline */}
        <div>
          <h2 className="font-display text-3xl sm:text-4xl leading-[0.9] tracking-[0.015em] text-linen uppercase">
            {role.title}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-muted-light leading-relaxed">
            {role.tagline}
          </p>
        </div>

        {/* Deterministic Readiness Meter */}
        <div className="rounded-panel bg-black-soft border border-line-dark p-3.5">
          <Meter
            value={gapReport.readiness}
            label="Estimated readiness (indicative)"
            surface="dark"
          />
          <p className="mt-2 font-mono text-[11px] text-muted-light tabular-nums">
            {gapReport.counts.have} have · {gapReport.counts.partial} partial ·{" "}
            {gapReport.counts.missing} missing
          </p>
        </div>

        {/* Grounded Fit Reasons */}
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-status-have mb-2">
            Why it fits
          </p>
          <ul className="space-y-1.5">
            {fitReasons.map((reason, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-linen/90 leading-relaxed"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 text-status-have shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Honest Watch-Outs */}
        <div className="rounded-input bg-black-soft/80 border border-line-dark p-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-status-partial mb-1.5">
            Watch-outs
          </p>
          <ul className="space-y-1">
            {watchOuts.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-muted-light leading-relaxed"
              >
                <AlertCircle
                  className="h-3.5 w-3.5 text-status-partial shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Top Missing / Gap Skill Preview */}
        {topMissing.length > 0 && (
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-light mb-2">
              Top priority gaps
            </p>
            <div className="flex flex-wrap gap-1.5">
              {topMissing.map((item) => (
                <span
                  key={item.skillId}
                  className="inline-flex items-center rounded-pill border border-line-dark bg-black-soft px-2.5 py-0.5 text-[11px] font-medium text-cotton"
                >
                  {item.skillName}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Primary Action */}
      <div className="mt-6 pt-4 border-t border-line-dark">
        <Link href={`/gap/${role.id}`} className="block">
          <Button
            variant="primary"
            className="w-full"
            icon={<ArrowUpRight className="h-4 w-4" />}
          >
            Inspect skill gap
          </Button>
        </Link>
      </div>
    </Card>
  );
}
