"use client";

import { Button, buttonClasses, QuantityStepper } from "@zoolander/ui";
import { ArrowRight, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { pickupShortLabel } from "@/components/catalog/animal-card";
import { CatalogImage } from "@/components/catalog/catalog-image";
import { CATEGORY_LABELS, itemCategory } from "@/data/mockData";
import { computeTotals, resolveLines, type CartLine, type ResolvedLine } from "@/lib/checkout";
import { formatPrice, pluralPl } from "@/lib/format";
import { useShopHydrated, useShopStore } from "@/lib/shop-store";
import { CheckoutShell, CheckoutSkeleton, EmptyCart } from "./checkout-shell";
import { PromoCodeForm } from "./promo-code-form";
import { TotalsSummary } from "./totals-summary";

export function CartView() {
  const hydrated = useShopHydrated();
  const lines = useShopStore((s) => s.lines);
  const promoCode = useShopStore((s) => s.promoCode);
  const setQuantity = useShopStore((s) => s.setQuantity);
  const removeItem = useShopStore((s) => s.removeItem);
  const addItem = useShopStore((s) => s.addItem);
  const [removed, setRemoved] = useState<{ line: CartLine; name: string } | null>(null);

  const resolved = useMemo(() => resolveLines(lines), [lines]);
  const totals = useMemo(() => computeTotals(lines, promoCode, null), [lines, promoCode]);

  useEffect(() => {
    if (!removed) return;
    const id = window.setTimeout(() => setRemoved(null), 6000);
    return () => window.clearTimeout(id);
  }, [removed]);

  if (!hydrated) return <CheckoutSkeleton step={0} />;

  const undoBar = removed && (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-card bg-charcoal px-4 py-3 text-sm text-white"
    >
      <span className="min-w-0 truncate">Usunięto: {removed.name}</span>
      <button
        type="button"
        onClick={() => {
          addItem(removed.line.itemId, removed.line.quantity);
          setRemoved(null);
        }}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 font-semibold text-led hover:bg-white/10"
      >
        <Undo2 aria-hidden="true" className="size-4" />
        Cofnij
      </button>
    </div>
  );

  if (resolved.length === 0) {
    return (
      <>
        {undoBar && <div className="mx-auto w-full max-w-xl px-4 pt-6">{undoBar}</div>}
        <EmptyCart />
      </>
    );
  }

  return (
    <CheckoutShell
      step={0}
      title="Koszyk"
      description={`${totals.itemCount} ${pluralPl(totals.itemCount, "produkt", "produkty", "produktów")} w koszyku`}
      aside={
        <>
          <PromoCodeForm />
          <TotalsSummary totals={totals}>
            <Link
              href="/koszyk/dostawa"
              className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}
            >
              Przejdź do wyboru dostawy
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/" className={buttonClasses({ variant: "ghost", size: "md", fullWidth: true })}>
              Kontynuuj zakupy
            </Link>
          </TotalsSummary>
        </>
      }
    >
      {undoBar}
      <ul className="flex flex-col gap-3" aria-label="Produkty w koszyku">
        {resolved.map((line) => (
          <CartLineItem
            key={line.itemId}
            line={line}
            onQuantityChange={(q) => setQuantity(line.itemId, q)}
            onRemove={() => {
              removeItem(line.itemId);
              setRemoved({ line: { itemId: line.itemId, quantity: line.quantity }, name: line.item.name });
            }}
          />
        ))}
      </ul>
    </CheckoutShell>
  );
}

function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
}: {
  line: ResolvedLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { item } = line;
  const isAnimal = item.kind === "animal";
  const subtitle = isAnimal ? `${item.species} · ${pickupShortLabel(item)}` : item.variant;

  const image = (
    <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-surface-soft sm:w-36">
      <CatalogImage image={item.image} sizes="(min-width: 640px) 144px, 96px" />
    </div>
  );

  return (
    <li className="flex gap-3 rounded-card border border-line bg-surface p-3 shadow-card sm:gap-5 sm:p-4">
      {isAnimal ? (
        <Link href={`/zwierzeta/${item.slug}`} aria-label={`Zobacz profil: ${item.name}`} className="shrink-0">
          {image}
        </Link>
      ) : (
        image
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase">
              {CATEGORY_LABELS[itemCategory(item)]}
            </p>
            <h2 className={isAnimal ? "font-serif text-xl leading-tight font-semibold" : "text-sm leading-snug font-semibold sm:text-base"}>
              {item.name}
            </h2>
            <p className="text-xs text-ink-muted sm:text-sm">{subtitle}</p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={onRemove}
            aria-label={`Usuń z koszyka: ${item.name}`}
            title="Usuń z koszyka"
            className="-mt-1 -mr-1 size-9 shrink-0 text-ink-muted hover:bg-danger/5 hover:text-danger"
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="flex flex-col gap-1">
            <QuantityStepper
              size="sm"
              value={line.quantity}
              min={1}
              max={line.maxQuantity}
              onChange={onQuantityChange}
              itemLabel={item.name}
            />
            {isAnimal && <span className="text-[0.6875rem] text-ink-muted">Unikalny pupil · 1 szt.</span>}
          </div>
          <div className="flex flex-col items-end">
            {line.quantity > 1 && (
              <span className="text-xs text-ink-muted tabular-nums">
                {line.quantity} × {formatPrice(line.unitPriceGrosze)}
              </span>
            )}
            <span className="text-base font-semibold tabular-nums" aria-label={`Razem: ${formatPrice(line.totalGrosze)}`}>
              {formatPrice(line.totalGrosze)}
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}
