import { Check } from "lucide-react";
import { cn } from "./cn";

export interface StepperItem {
  label: string;
  shortLabel?: string;
}

export interface StepperProps {
  steps: StepperItem[];
  currentStep: number; // 1-based index
  onStepClick?: (stepNumber: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepperProps) {
  const total = steps.length;
  const clamped = Math.min(Math.max(currentStep, 1), total);
  const progressPercent = Math.round((clamped / total) * 100);

  return (
    <div className={cn("w-full", className)}>
      {/* Monospace Step Counter + Linear Bar */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="font-sans text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-muted-light">
          STEP {String(clamped).padStart(2, "0")} OF{" "}
          {String(total).padStart(2, "0")}
        </span>
        <span className="font-mono text-xs font-bold text-cotton tabular-nums">
          {String(clamped).padStart(2, "0")}/{String(total).padStart(2, "0")}
        </span>
      </div>

      <div
        className="h-1.5 w-full rounded-pill bg-linen/15 overflow-hidden mb-4"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Step ${clamped} of ${total}`}
      >
        <div
          className="h-full rounded-pill bg-tangerine transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 3-Step Horizontal Index Tabs (compact on 375px) */}
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < clamped;
          const isActive = stepNum === clamped;
          const clickable = Boolean(onStepClick) && stepNum <= clamped;

          const baseClass = cn(
            "w-full rounded-panel border px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left transition-colors duration-150 min-w-0",
            isActive && "border-tangerine bg-tangerine/12 text-linen",
            isCompleted &&
              "border-status-have/40 bg-status-have/10 text-status-have",
            !isActive &&
              !isCompleted &&
              "border-line-dark bg-black-soft text-muted-light"
          );

          const inner = (
            <>
              <div className="flex items-center justify-between gap-1 font-mono text-[11px] font-bold">
                <span
                  className={cn(
                    isActive
                      ? "text-tangerine"
                      : isCompleted
                        ? "text-status-have"
                        : "text-muted-light"
                  )}
                >
                  {String(stepNum).padStart(2, "0")}
                </span>
                {isCompleted && (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
              </div>
              <p className="mt-1 text-[11px] sm:text-xs font-bold truncate">
                {step.shortLabel ? (
                  <>
                    <span className="sm:hidden">{step.shortLabel}</span>
                    <span className="hidden sm:inline">{step.label}</span>
                  </>
                ) : (
                  step.label
                )}
              </p>
            </>
          );

          return (
            <li key={step.label} className="min-w-0">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick?.(stepNum)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    baseClass,
                    "cursor-pointer hover:border-linen/50 focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
                  )}
                >
                  {inner}
                </button>
              ) : (
                <div
                  aria-current={isActive ? "step" : undefined}
                  className={baseClass}
                >
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
