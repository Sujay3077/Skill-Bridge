import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "./cn";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger-subtle";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-tangerine text-ink border border-transparent hover:bg-tangerine-hover hover:text-linen",
    secondary:
      "bg-black-hole text-linen border border-line-dark hover:border-linen",
    ghost:
      "bg-transparent text-muted-light border border-line-dark hover:border-linen hover:text-linen",
    "danger-subtle":
      "status-missing border hover:bg-status-missing/25",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "min-h-[44px] px-4 py-2 text-xs gap-2",
    md: "min-h-[44px] px-[22px] py-3 text-[13px] gap-2.5",
    lg: "min-h-[48px] px-7 py-3.5 text-sm gap-2.5",
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-pill font-sans font-extrabold tracking-[-0.01em]",
        "transition-all duration-200 ease-out cursor-pointer select-none",
        "hover:-translate-y-0.5 active:translate-y-0",
        "focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2",
        "disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none disabled:transform-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
      {!loading && icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
    </button>
  );
}
