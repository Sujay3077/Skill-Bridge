import { Check, X } from "lucide-react";
import { cn } from "./cn";

export interface SelectableChipProps {
  variant?: "selectable";
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export interface RemovableChipProps {
  variant: "removable";
  label: string;
  level?: 1 | 2 | 3;
  disabled?: boolean;
  onRemove?: () => void;
  className?: string;
}

export type ChipProps = SelectableChipProps | RemovableChipProps;

const LEVEL_DOT_STYLES: Record<1 | 2 | 3, string> = {
  1: "bg-status-partial",
  2: "bg-tangerine",
  3: "bg-status-have",
};

const LEVEL_TEXT: Record<1 | 2 | 3, string> = {
  1: "L1",
  2: "L2",
  3: "L3",
};

export function Chip(props: ChipProps) {
  if (props.variant === "removable") {
    const { label, level, disabled = false, onRemove, className } = props;
    return (
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-pill pl-3.5 pr-1.5 py-1.5 min-h-[44px]",
          "bg-black-soft text-linen border border-line-dark text-xs font-semibold",
          "max-w-full",
          disabled && "opacity-45 pointer-events-none",
          className
        )}
      >
        {level !== undefined && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cotton bg-black-hole border border-line-dark px-1.5 py-0.5 rounded-pill shrink-0">
            <span
              className={cn("h-1.5 w-1.5 rounded-full", LEVEL_DOT_STYLES[level])}
              aria-hidden="true"
            />
            {LEVEL_TEXT[level]}
          </span>
        )}
        <span className="truncate">{label}</span>
        {onRemove && (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            aria-label={`Remove ${label}`}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0",
              "text-muted-light hover:text-status-missing hover:bg-status-missing/15",
              "transition-colors duration-150 cursor-pointer",
              "focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-1"
            )}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </span>
    );
  }

  const {
    label,
    selected = false,
    disabled = false,
    onClick,
    className,
  } = props;

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-4 py-2 min-h-[44px]",
        "text-xs font-semibold border transition-all duration-150 cursor-pointer",
        "focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2",
        "disabled:opacity-45 disabled:cursor-not-allowed",
        selected
          ? "bg-tangerine text-ink border-tangerine"
          : "bg-black-soft text-linen border-line-dark hover:border-linen/50",
        className
      )}
    >
      <span>{label}</span>
      {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
    </button>
  );
}
