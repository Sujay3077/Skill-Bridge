import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "dark" | "elevated" | "linen" | "cotton" | "natural" | "tangerine";
  padding?: "sm" | "md" | "lg";
  hoverable?: boolean;
  children: ReactNode;
}

export function Card({
  variant = "dark",
  padding = "md",
  hoverable = false,
  className,
  children,
  ...props
}: CardProps) {
  const variants: Record<NonNullable<CardProps["variant"]>, string> = {
    dark: "bg-black-hole text-linen border border-line-dark",
    elevated: "bg-black-soft text-linen border border-line-dark",
    linen: "bg-linen text-ink border border-line-light",
    cotton: "bg-cotton text-ink border border-line-light",
    natural: "bg-natural text-ink border border-line-light",
    tangerine: "bg-tangerine text-ink border border-ink/15",
  };

  const paddings: Record<NonNullable<CardProps["padding"]>, string> = {
    sm: "p-4 sm:p-5",
    md: "p-4 sm:p-7",
    lg: "p-5 sm:p-8",
  };

  return (
    <div
      className={cn(
        "rounded-card transition-all duration-200 min-w-0",
        variants[variant],
        paddings[padding],
        hoverable &&
          (variant === "dark" || variant === "elevated"
            ? "hover:-translate-y-0.5 hover:border-tangerine/70 hover:shadow-glow"
            : "hover:-translate-y-0.5 hover:border-ink/40"),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
