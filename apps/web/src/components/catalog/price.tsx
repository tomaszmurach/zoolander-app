import { cn } from "@zoolander/ui";
import { formatPrice } from "@/lib/format";

interface PriceProps {
  priceGrosze: number;
  /** Regular price; rendered crossed out when higher than the current price. */
  originalPriceGrosze?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "text-[0.9375rem]",
  md: "text-base",
  lg: "text-2xl sm:text-3xl",
} as const;

export function Price({ priceGrosze, originalPriceGrosze, size = "md", className }: PriceProps) {
  const promo = originalPriceGrosze !== undefined && originalPriceGrosze > priceGrosze;
  return (
    <span className={cn("relative inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className={cn("font-semibold tabular-nums", sizes[size], promo ? "text-danger" : "text-ink")}>
        {promo && <span className="sr-only">Cena promocyjna: </span>}
        {formatPrice(priceGrosze)}
      </span>
      {promo && (
        <s className={cn("text-ink-muted tabular-nums", size === "lg" ? "text-base" : "text-xs")}>
          <span className="sr-only">Cena regularna: </span>
          {formatPrice(originalPriceGrosze)}
        </s>
      )}
    </span>
  );
}
