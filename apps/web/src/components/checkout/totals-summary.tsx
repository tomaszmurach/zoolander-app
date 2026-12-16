import { PriceSummary, type PriceSummaryRow } from "@zoolander/ui";
import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import type { Totals } from "@/lib/checkout";

interface TotalsSummaryProps {
  totals: Totals;
  title?: string;
  /** Shown in the delivery row before a method is chosen. */
  deliveryPlaceholder?: string;
  children?: ReactNode;
  className?: string;
}

export function totalsRows(totals: Totals, deliveryPlaceholder = "Wybierzesz w następnym kroku"): PriceSummaryRow[] {
  const rows: PriceSummaryRow[] = [
    {
      id: "items",
      label: `Produkty (${totals.itemCount} szt.)`,
      value: formatPrice(totals.subtotal),
    },
  ];
  if (totals.promo) {
    rows.push({
      id: "promo",
      label: `Rabat ${totals.promo.code} (−${totals.promo.percentOff}%)`,
      value: formatPrice(-totals.discount),
      tone: "positive",
    });
  }
  rows.push(
    totals.delivery === null
      ? { id: "delivery", label: "Dostawa", value: deliveryPlaceholder, tone: "muted" }
      : { id: "delivery", label: "Dostawa", value: totals.delivery === 0 ? "Gratis" : formatPrice(totals.delivery) },
  );
  return rows;
}

/** `PriceSummary` fed with checkout totals. */
export function TotalsSummary({ totals, title, deliveryPlaceholder, children, className }: TotalsSummaryProps) {
  return (
    <PriceSummary
      title={title}
      rows={totalsRows(totals, deliveryPlaceholder)}
      totalValue={formatPrice(totals.total)}
      note="Ceny zawierają VAT. Płatność jest symulowana — to wersja demonstracyjna."
      className={className}
    >
      {children}
    </PriceSummary>
  );
}
