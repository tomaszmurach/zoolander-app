import { cn } from "../lib/cn";

export interface WordmarkProps {
  /** `dark` renders white text for charcoal backgrounds. */
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-4xl sm:text-5xl",
} as const;

/** The "ZOOLANDER 2.0" serif brand wordmark. */
export function Wordmark({ tone = "light", size = "md", className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-[0.3em] font-serif leading-none whitespace-nowrap",
        sizes[size],
        tone === "dark" ? "text-white" : "text-ink",
        className,
      )}
    >
      <span className="font-semibold tracking-[0.14em]">ZOOLANDER</span>
      <span className={cn("font-medium italic", tone === "dark" ? "text-led" : "text-ink-muted")}>
        2.0
      </span>
    </span>
  );
}
