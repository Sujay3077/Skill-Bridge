import type { ReactNode } from "react";
import { cn } from "./cn";

export function Container({
  children,
  size = "default",
  className,
}: {
  children: ReactNode;
  size?: "narrow" | "default" | "wide";
  className?: string;
}) {
  const widths = {
    narrow: "max-w-[780px]",
    default: "max-w-[1000px]",
    wide: "max-w-[1180px]",
  };

  return (
    <div
      className={cn(
        "w-full mx-auto px-3 sm:px-6",
        widths[size],
        className
      )}
    >
      {children}
    </div>
  );
}

export function Section({
  children,
  eyebrow,
  title,
  description,
  className,
  id,
}: {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-8 sm:py-12", className)}>
      {(eyebrow || title || description) && (
        <div className="mb-6 sm:mb-8">
          {eyebrow && (
            <p className="font-sans text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-muted-light mb-3">
              {eyebrow}
            </p>
          )}
          {title && (
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.88] tracking-[0.015em] text-linen uppercase">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-3 text-sm sm:text-base text-muted-light max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
