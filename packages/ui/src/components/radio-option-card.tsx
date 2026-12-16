"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface RadioOptionCardProps<TValue extends string = string> {
  /** Shared `name` of the radio group. */
  name: string;
  value: TValue;
  checked: boolean;
  onChange: (value: TValue) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned meta such as a price ("Gratis", "19,99 zł"). */
  aside?: ReactNode;
  /** Icon shown in a rounded tile on the left. */
  icon?: ReactNode;
  disabled?: boolean;
  /**
   * Extra content revealed under the option while it is selected
   * (e.g. the Zwierzakomat location picker or the BLIK code field).
   * Rendered outside the <label> so nested form fields keep their own labels.
   */
  children?: ReactNode;
  className?: string;
}

export function RadioOptionCard<TValue extends string = string>({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  aside,
  icon,
  disabled = false,
  children,
  className,
}: RadioOptionCardProps<TValue>) {
  return (
    <div
      className={cn(
        "relative rounded-card border bg-surface font-sans transition-[border-color,box-shadow,background-color] duration-150",
        checked
          ? "border-charcoal shadow-[0_0_0_1px_var(--color-charcoal)]"
          : "border-line hover:border-ink-muted/40",
        disabled && "opacity-50",
        className,
      )}
    >
      <label
        className={cn(
          "flex items-center gap-3.5 p-4 sm:gap-4 sm:p-5",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => onChange(value)}
          className="peer sr-only"
        />
        {/* Custom radio indicator */}
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal",
            checked ? "border-charcoal" : "border-ink-muted/65",
          )}
        >
          <span
            className={cn(
              "size-2.5 rounded-full bg-charcoal transition-transform duration-150",
              checked ? "scale-100" : "scale-0",
            )}
          />
        </span>
        {icon && (
          <span
            aria-hidden="true"
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors [&_svg]:size-5",
              checked ? "bg-charcoal text-white" : "bg-surface-soft text-ink",
            )}
          >
            {icon}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[0.9375rem] font-semibold text-ink">{title}</span>
          {description && <span className="text-sm leading-snug text-ink-muted">{description}</span>}
        </span>
        {aside && <span className="shrink-0 text-sm font-semibold text-ink">{aside}</span>}
      </label>
      {checked && !disabled && children && (
        <div className="border-t border-line px-4 pt-4 pb-4 sm:px-5 sm:pb-5">{children}</div>
      )}
    </div>
  );
}
