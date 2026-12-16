import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SectionHeaderProps {
  title: ReactNode;
  /** Small uppercase label above the title. */
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Right-aligned action, e.g. a "Zobacz wszystkie" link. */
  action?: ReactNode;
  /** Heading level used for the title. */
  as?: "h1" | "h2" | "h3";
  /** `dark` for use on charcoal Zwierzakomat sections. */
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}

const titleSizes = {
  h1: "text-4xl sm:text-5xl lg:text-6xl",
  h2: "text-3xl sm:text-4xl",
  h3: "text-2xl sm:text-3xl",
} as const;

export function SectionHeader({
  title,
  eyebrow,
  description,
  action,
  as: Heading = "h2",
  tone = "light",
  align = "left",
  className,
}: SectionHeaderProps) {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex gap-4",
        centered ? "flex-col items-center text-center" : "flex-row items-end justify-between",
        className,
      )}
    >
      <div className={cn("flex min-w-0 flex-col gap-2", centered && "items-center")}>
        {eyebrow && (
          <span
            className={cn(
              "font-sans text-xs font-semibold tracking-[0.18em] uppercase",
              dark ? "text-led" : "text-ink-muted",
            )}
          >
            {eyebrow}
          </span>
        )}
        <Heading
          className={cn(
            "font-serif leading-[1.05] font-semibold tracking-tight text-balance",
            titleSizes[Heading],
            dark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </Heading>
        {description && (
          <p
            className={cn(
              "max-w-2xl font-sans text-[0.9375rem] leading-relaxed text-pretty",
              dark ? "text-white/70" : "text-ink-muted",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
