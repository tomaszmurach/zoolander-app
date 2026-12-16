"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface FilterPillOption<TValue extends string = string> {
  value: TValue;
  label: string;
  /** Optional count shown after the label. */
  count?: number;
  icon?: ReactNode;
}

export interface FilterPillsProps<TValue extends string = string> {
  options: FilterPillOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  /** Accessible name of the group, e.g. "Kategorie". */
  ariaLabel: string;
  className?: string;
}

/**
 * Single-select row of pill buttons (category filters). Scrolls horizontally
 * on narrow screens instead of wrapping or overflowing the page.
 */
export function FilterPills<TValue extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: FilterPillsProps<TValue>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-sans text-sm font-medium whitespace-nowrap",
              "transition-[background-color,border-color,color] duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal",
              "[&_svg]:size-4",
              active
                ? "border-charcoal bg-charcoal text-white"
                : "border-line bg-surface text-ink hover:border-ink-muted/40 hover:bg-surface-soft",
            )}
          >
            {option.icon && <span aria-hidden="true" className="flex">{option.icon}</span>}
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  active ? "bg-white/15 text-white" : "bg-surface-soft text-ink-muted",
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
