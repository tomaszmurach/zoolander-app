import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type CardVariant =
  /** White card with a hairline border. */
  | "default"
  /** Warm alabaster surface without border. */
  | "soft"
  /** Matte charcoal Zwierzakomat surface with white text. */
  | "dark";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  /** Adds hover elevation, for clickable cards. */
  interactive?: boolean;
}

const variants: Record<CardVariant, string> = {
  default: "bg-surface text-ink border border-line shadow-card",
  soft: "bg-surface-soft text-ink border border-transparent",
  dark: "bg-charcoal text-white border border-charcoal-line",
};

const paddings: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4 sm:p-5",
  lg: "p-5 sm:p-7",
};

export function Card({
  variant = "default",
  padding = "md",
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-card",
        variants[variant],
        paddings[padding],
        interactive &&
          "transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        interactive && variant === "dark" && "hover:border-led/40",
        className,
      )}
      {...props}
    />
  );
}
