"use client";

import { Badge, Button, cn } from "@zoolander/ui";
import { Check, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { CATEGORY_LABELS, isOnPromotion, type Product } from "@/data/mockData";
import { useShopStore } from "@/lib/shop-store";
import { discountPercent } from "@/lib/format";
import { CatalogImage } from "./catalog-image";
import { Price } from "./price";

interface ProductCardProps {
  product: Product;
  className?: string;
  sizes?: string;
}

export function ProductCard({
  product,
  className,
  sizes = "(min-width: 1280px) 300px, (min-width: 640px) 33vw, 50vw",
}: ProductCardProps) {
  const addItem = useShopStore((s) => s.addItem);
  const [justAdded, setJustAdded] = useState(false);
  const promo = isOnPromotion(product);

  useEffect(() => {
    if (!justAdded) return;
    const id = window.setTimeout(() => setJustAdded(false), 1600);
    return () => window.clearTimeout(id);
  }, [justAdded]);

  const add = () => {
    addItem(product.id);
    setJustAdded(true);
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-soft">
        <CatalogImage
          image={product.image}
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5 sm:p-3">
          {promo ? (
            <Badge tone="dark" size="sm">
              −{discountPercent(product.originalPriceGrosze, product.priceGrosze)}%
            </Badge>
          ) : (
            <span />
          )}
          {product.label && (
            <Badge tone="outline" size="sm" className="hidden bg-surface/85 backdrop-blur-sm sm:inline-flex">
              {product.label}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="truncate text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase">
          {CATEGORY_LABELS[product.category]} · {product.audience}
        </p>
        <h3 className="text-sm leading-snug font-semibold text-ink sm:text-[0.9375rem]">{product.name}</h3>
        <p className="text-xs text-ink-muted sm:text-sm">{product.variant}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price
            priceGrosze={product.priceGrosze}
            originalPriceGrosze={product.originalPriceGrosze}
            size="sm"
            className="flex-col items-start sm:flex-row sm:items-baseline"
          />
          <Button
            size="icon"
            variant={justAdded ? "secondary" : "primary"}
            onClick={add}
            aria-label={`Dodaj do koszyka: ${product.name}, ${product.variant}`}
            title="Dodaj do koszyka"
            className={cn("shrink-0", justAdded && "border-locker text-green-700")}
          >
            {justAdded ? <Check aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
          </Button>
        </div>
      </div>
      <span role="status" className="sr-only">
        {justAdded ? `Dodano do koszyka: ${product.name}` : ""}
      </span>
    </article>
  );
}
