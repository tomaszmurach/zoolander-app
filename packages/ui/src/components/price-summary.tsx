import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface PriceSummaryRow {
  /** Stable key; defaults to the row index. */
  id?: string;
  label: ReactNode;
  value: ReactNode;
  /** `positive` for discounts, `muted` for informational rows. */
  tone?: "default" | "positive" | "muted";
}

export interface PriceSummaryProps {
  title?: ReactNode;
  titleAs?: "h2" | "h3";
  rows: PriceSummaryRow[];
  totalLabel?: ReactNode;
  totalValue: ReactNode;
  /** Small print under the total (e.g. "Ceny zawierają VAT"). */
  note?: ReactNode;
  /** Actions rendered under the summary (CTA buttons). */
  children?: ReactNode;
  className?: string;
}

/** Order totals card. Values are pre-formatted by the caller (currency-agnostic). */
export function PriceSummary({
  title = "Podsumowanie",
  titleAs: Title = "h2",
  rows,
  totalLabel = "Do zapłaty",
  totalValue,
  note,
  children,
  className,
}: PriceSummaryProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-card border border-line bg-surface p-5 font-sans shadow-card sm:p-6",
        className,
      )}
    >
      {title && <Title className="font-serif text-2xl leading-tight font-semibold text-ink">{title}</Title>}
      <dl className="flex flex-col gap-2.5 text-sm">
        {rows.map((row, i) => (
          <div key={row.id ?? i} className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted">{row.label}</dt>
            <dd
              className={cn(
                "text-right font-medium tabular-nums",
                row.tone === "positive"
                  ? "text-green-700"
                  : row.tone === "muted"
                    ? "font-normal text-ink-muted"
                    : "text-ink",
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
        <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-line pt-4">
          <dt className="font-semibold text-ink">{totalLabel}</dt>
          <dd aria-live="polite" className="text-2xl font-semibold text-ink tabular-nums">
            {totalValue}
          </dd>
        </div>
      </dl>
      {note && <p className="-mt-1 text-xs text-ink-muted">{note}</p>}
      {children && <div className="flex flex-col gap-2.5 pt-1">{children}</div>}
    </section>
  );
}
