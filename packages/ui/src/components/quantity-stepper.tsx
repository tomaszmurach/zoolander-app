"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/cn";

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  /** Accessible name of the item, used in button labels (e.g. "Albert"). */
  itemLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  itemLabel,
  disabled = false,
  className,
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;
  const suffix = itemLabel ? ` — ${itemLabel}` : "";

  const buttonClass = cn(
    "flex items-center justify-center rounded-full text-ink transition-colors duration-150",
    "hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-charcoal",
    "disabled:cursor-not-allowed disabled:text-ink-muted/40 disabled:hover:bg-transparent",
    size === "sm" ? "size-8 [&_svg]:size-3.5" : "size-10 [&_svg]:size-4",
  );

  return (
    <div
      role="group"
      aria-label={`Ilość${suffix}`}
      className={cn(
        "inline-flex items-center rounded-full border border-line bg-surface p-0.5 font-sans",
        disabled && "opacity-50",
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={!canDecrement}
        aria-label={`Zmniejsz ilość${suffix}`}
      >
        <Minus aria-hidden="true" strokeWidth={2.25} />
      </button>
      <output
        aria-live="polite"
        className={cn(
          "min-w-8 text-center font-semibold tabular-nums text-ink",
          size === "sm" ? "text-sm" : "text-base",
        )}
      >
        {value}
      </output>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={!canIncrement}
        aria-label={`Zwiększ ilość${suffix}`}
      >
        <Plus aria-hidden="true" strokeWidth={2.25} />
      </button>
    </div>
  );
}
