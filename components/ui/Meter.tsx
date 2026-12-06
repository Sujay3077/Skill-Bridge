import { cn } from "./cn";

export interface MeterProps {
  value: number;
  label?: string;
  variant?: "bar" | "ring";
  surface?: "dark" | "light";
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Meter({
  value,
  label,
  variant = "bar",
  surface = "dark",
  size = 64,
  strokeWidth = 6,
  className,
}: MeterProps) {
  const clamped = Math.min(Math.max(Math.round(value), 0), 100);

  if (variant === "ring") {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (clamped / 100) * circumference;

    return (
      <div
        className={cn("inline-flex items-center gap-3", className)}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Readiness meter"}
      >
        <div
          className="relative inline-flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
        >
          <svg
            width={size}
            height={size}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              fill="none"
              className={
                surface === "light" ? "text-ink/15" : "text-linen/15"
              }
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="none"
              className="text-tangerine transition-[stroke-dashoffset] duration-300 ease-out"
            />
          </svg>
          <span
            className={cn(
              "absolute font-mono text-xs font-bold tabular-nums",
              surface === "light" ? "text-ink" : "text-linen"
            )}
          >
            {clamped}%
          </span>
        </div>
        {label && (
          <span
            className={cn(
              "text-xs font-medium",
              surface === "light" ? "text-muted-dark" : "text-muted-light"
            )}
          >
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        {label ? (
          <span
            className={cn(
              "text-xs font-semibold",
              surface === "light" ? "text-muted-dark" : "text-muted-light"
            )}
          >
            {label}
          </span>
        ) : (
          <span className="sr-only">Progress</span>
        )}
        <span
          className={cn(
            "font-mono text-xs font-bold tabular-nums",
            surface === "light" ? "text-ink" : "text-cotton"
          )}
        >
          {clamped}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Readiness meter"}
        className={cn(
          "h-1.5 w-full rounded-pill overflow-hidden",
          surface === "light" ? "bg-ink/15" : "bg-linen/15"
        )}
      >
        <div
          className="h-full rounded-pill bg-tangerine transition-[width] duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
