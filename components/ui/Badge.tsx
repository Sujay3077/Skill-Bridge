import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "./cn";

export type BadgeVariant =
  | "strong"
  | "good"
  | "stretch"
  | "have"
  | "partial"
  | "missing"
  | "demo"
  | "tangerine"
  | "dark"
  | "linen"
  | "cotton";

export interface BadgeProps {
  variant?: BadgeVariant;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  strong: "status-have border",
  have: "status-have border",
  good: "status-partial border",
  partial: "status-partial border",
  missing: "status-missing border",
  stretch: "status-stretch border",
  demo: "bg-tangerine/15 text-tangerine border border-tangerine/45 font-mono",
  tangerine: "bg-tangerine/15 text-tangerine border border-tangerine/40",
  dark: "bg-ink text-linen border border-line-dark",
  linen: "bg-linen text-ink border border-line-light",
  cotton: "bg-cotton text-ink border border-line-light",
};

export function Badge({
  variant = "dark",
  icon,
  children,
  className,
}: BadgeProps) {
  const resolvedIcon =
    icon ??
    (variant === "demo" ? (
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
    ) : null);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1",
        "text-[11px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {resolvedIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
