import { cn } from "./cn";

export interface LevelBarProps {
  current: 0 | 1 | 2 | 3;
  required: 1 | 2 | 3;
  showText?: boolean;
  className?: string;
}

export function LevelBar({
  current,
  required,
  showText = true,
  className,
}: LevelBarProps) {
  const met = current >= required;

  return (
    <div
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label={`Current level ${current} of required level ${required}`}
    >
      <div className="inline-flex items-center gap-1" aria-hidden="true">
        {[1, 2, 3].map((segment) => {
          const isFilled = segment <= current;
          const isRequired = segment <= required;

          return (
            <span
              key={segment}
              className={cn(
                "h-2 w-4 rounded-[3px] transition-colors duration-150",
                isFilled && met && "bg-status-have",
                isFilled && !met && "bg-status-partial",
                !isFilled &&
                  isRequired &&
                  "bg-black-soft border border-status-missing/60",
                !isFilled && !isRequired && "bg-linen/10"
              )}
            />
          );
        })}
      </div>
      {showText && (
        <span className="font-mono text-[11px] font-semibold text-muted-light tabular-nums">
          L{current}/L{required}
        </span>
      )}
    </div>
  );
}
