import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type ButtonVariant =
  /** Dark charcoal CTA — the default primary action. */
  | "primary"
  /** White with hairline border — secondary actions such as "← Powrót". */
  | "secondary"
  /** Text-only, for low-emphasis actions. */
  | "ghost"
  /** White button for use on dark charcoal sections. */
  | "inverse"
  /** Outlined button with warm LED border, for dark charcoal sections. */
  | "outline-inverse"
  /** Destructive action (e.g. remove from cart). */
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium whitespace-nowrap " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-150 select-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-charcoal text-white hover:bg-charcoal-hover shadow-sm",
  secondary: "bg-surface text-ink border border-line hover:bg-surface-soft hover:border-ink-muted/30",
  ghost: "bg-transparent text-ink hover:bg-surface-soft",
  inverse:
    "bg-surface text-charcoal hover:bg-surface-soft focus-visible:outline-led",
  "outline-inverse":
    "bg-transparent text-white border border-led/40 hover:border-led hover:bg-white/5 focus-visible:outline-led",
  danger: "bg-transparent text-danger border border-danger/25 hover:bg-danger/5",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-13 px-7 text-base",
  icon: "size-10 p-0",
};

/**
 * Returns the class string for a button. Use it to style links
 * (e.g. Next.js `<Link className={buttonClasses({ variant: "secondary" })}>`).
 */
export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<ButtonStyleOptions, "className"> {
  /** Icon rendered before the label. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the label. */
  trailingIcon?: ReactNode;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
}

export function Button({
  variant,
  size,
  fullWidth,
  leadingIcon,
  trailingIcon,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      ) : (
        leadingIcon
      )}
      {children}
      {!loading && trailingIcon}
    </button>
  );
}
