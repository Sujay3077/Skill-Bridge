import { cn } from "./cn";

export interface SkeletonProps {
  variant?: "line" | "card" | "badge" | "meter";
  className?: string;
}

export function Skeleton({ variant = "line", className }: SkeletonProps) {
  if (variant === "card") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "rounded-card border border-line-dark bg-black-hole p-5 sm:p-7 space-y-4",
          className
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="skeleton-shimmer h-5 w-24 rounded-pill" />
          <div className="skeleton-shimmer h-5 w-14 rounded-pill" />
        </div>
        <div className="skeleton-shimmer h-7 w-3/4 rounded-input" />
        <div className="space-y-2">
          <div className="skeleton-shimmer h-3.5 w-full rounded-input" />
          <div className="skeleton-shimmer h-3.5 w-5/6 rounded-input" />
        </div>
        <div className="skeleton-shimmer h-1.5 w-full rounded-pill pt-1" />
      </div>
    );
  }

  if (variant === "badge") {
    return (
      <div
        aria-hidden="true"
        className={cn("skeleton-shimmer h-6 w-24 rounded-pill", className)}
      />
    );
  }

  if (variant === "meter") {
    return (
      <div
        aria-hidden="true"
        className={cn("skeleton-shimmer h-2 w-full rounded-pill", className)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer h-4 w-full rounded-input", className)}
    />
  );
}
