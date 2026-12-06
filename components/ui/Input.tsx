import {
  useId,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "./cn";

interface FieldShellProps {
  id?: string;
  label?: string;
  optionalText?: string;
  hint?: string;
  error?: string;
}

function FieldHeader({
  id,
  label,
  optionalText,
}: {
  id: string;
  label?: string;
  optionalText?: string;
}) {
  if (!label) return null;
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5 min-w-0">
      <label
        htmlFor={id}
        className="font-sans text-[13px] font-bold text-linen min-w-0"
      >
        {label}
      </label>
      {optionalText && (
        <span className="font-mono text-[11px] text-muted-light shrink-0">
          {optionalText}
        </span>
      )}
    </div>
  );
}

function FieldFooter({
  id,
  hint,
  error,
}: {
  id: string;
  hint?: string;
  error?: string;
}) {
  if (error) {
    return (
      <p
        id={`${id}-error`}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-status-missing"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-light">
        {hint}
      </p>
    );
  }
  return null;
}

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    FieldShellProps {}

export function Input({
  id,
  label,
  optionalText,
  hint,
  error,
  className,
  disabled,
  ...props
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error
    ? `${fieldId}-error`
    : hint
      ? `${fieldId}-hint`
      : undefined;

  return (
    <div className="w-full max-w-full min-w-0">
      <FieldHeader id={fieldId} label={label} optionalText={optionalText} />
      <input
        id={fieldId}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full max-w-full min-w-0 min-h-[44px] rounded-input px-3.5 py-2.5",
          "bg-black-soft text-linen placeholder:text-muted-dark text-sm font-sans",
          "border transition-colors duration-150",
          error
            ? "border-status-missing focus:border-status-missing"
            : "border-line-dark focus:border-tangerine",
          "focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2",
          "disabled:opacity-45 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      <FieldFooter id={fieldId} hint={hint} error={error} />
    </div>
  );
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    FieldShellProps {}

export function Textarea({
  id,
  label,
  optionalText,
  hint,
  error,
  className,
  disabled,
  rows = 3,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error
    ? `${fieldId}-error`
    : hint
      ? `${fieldId}-hint`
      : undefined;

  return (
    <div className="w-full max-w-full min-w-0">
      <FieldHeader id={fieldId} label={label} optionalText={optionalText} />
      <textarea
        id={fieldId}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full max-w-full min-w-0 rounded-input px-3.5 py-2.5",
          "bg-black-soft text-linen placeholder:text-muted-dark text-sm font-sans leading-relaxed",
          "border transition-colors duration-150 resize-y",
          error
            ? "border-status-missing focus:border-status-missing"
            : "border-line-dark focus:border-tangerine",
          "focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2",
          "disabled:opacity-45 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      <FieldFooter id={fieldId} hint={hint} error={error} />
    </div>
  );
}
