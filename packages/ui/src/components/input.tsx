"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Visible label above the field. */
  label?: ReactNode;
  /** Helper text under the field. */
  hint?: ReactNode;
  /** Error message; also marks the field as invalid. */
  error?: ReactNode;
  /** Icon or adornment inside the field, on the left (e.g. a search icon). */
  leadingIcon?: ReactNode;
  /** Adornment inside the field, on the right (e.g. a clear button). */
  trailing?: ReactNode;
  /** Visual size. */
  inputSize?: "md" | "lg";
  /** Class for the outer wrapper. */
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  hint,
  error,
  leadingIcon,
  trailing,
  inputSize = "md",
  id,
  className,
  containerClassName,
  ref,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      {label && (
        <label htmlFor={inputId} className="font-sans text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-4 flex text-ink-muted [&_svg]:size-[1.125rem]">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full min-w-0 rounded-xl border border-line bg-surface font-sans text-ink placeholder:text-ink-muted/85",
            "transition-[border-color,box-shadow] duration-150 outline-none",
            "focus:border-charcoal focus:ring-4 focus:ring-charcoal/8",
            "disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-ink-muted",
            inputSize === "md" ? "h-11 px-4 text-[0.9375rem]" : "h-13 px-5 text-base",
            leadingIcon && (inputSize === "md" ? "pl-11" : "pl-12"),
            trailing && "pr-12",
            error && "border-danger focus:border-danger focus:ring-danger/10",
            className,
          )}
          {...props}
        />
        {trailing && <span className="absolute right-2 flex items-center">{trailing}</span>}
      </div>
      {error ? (
        <p id={errorId} className="font-sans text-xs font-medium text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="font-sans text-xs text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
