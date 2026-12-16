import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type BadgeTone =
  /** Soft grey, neutral metadata. */
  | "neutral"
  /** Charcoal fill, white text. */
  | "dark"
  /** Locker green — "Dostępny", "Dostarczone". */
  | "success"
  /** Warm LED — captions on dark Zwierzakomat surfaces. */
  | "led"
  /** Red — "LIVE", "Niedostępny". */
  | "danger"
  /** Amber — in-progress states such as "W przygotowaniu". */
  | "warning"
  /** Transparent with hairline border. */
  | "outline"
  /** Translucent, for overlays on dark imagery. */
  | "glass";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  /** Shows a small status dot before the label. */
  dot?: boolean;
  /** Animates the status dot (live indicators). */
  pulse?: boolean;
}

const tones: Record<BadgeTone, { badge: string; dot: string }> = {
  neutral: { badge: "bg-surface-soft text-ink-muted border-line", dot: "bg-ink-muted" },
  dark: { badge: "bg-charcoal text-white border-charcoal", dot: "bg-locker" },
  success: { badge: "bg-locker/10 text-green-800 border-locker/25", dot: "bg-locker" },
  led: { badge: "bg-led/10 text-led border-led/30", dot: "bg-led" },
  danger: { badge: "bg-danger/8 text-red-700 border-danger/20", dot: "bg-live" },
  warning: { badge: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" },
  outline: { badge: "bg-transparent text-ink border-line", dot: "bg-ink" },
  glass: { badge: "bg-black/45 text-white border-white/15 backdrop-blur-sm", dot: "bg-locker" },
};

const sizes: Record<BadgeSize, string> = {
  sm: "h-6 px-2.5 text-[0.6875rem] gap-1.5",
  md: "h-7 px-3 text-xs gap-2",
};

export function Badge({
  tone = "neutral",
  size = "md",
  dot = false,
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border font-sans font-semibold tracking-wide whitespace-nowrap",
        t.badge,
        sizes[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", t.dot, pulse && "animate-pulse-dot")}
        />
      )}
      {children}
    </span>
  );
}
