"use client";

import { buttonClasses, SectionHeader } from "@zoolander/ui";
import { ChevronRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { CatalogImage } from "@/components/catalog/catalog-image";
import { DELIVERY_METHODS, isArchivedOrder, orderTotal, type Order } from "@/data/mockData";
import { formatDate, formatPrice, pluralPl } from "@/lib/format";
import { useShopHydrated, useShopStore } from "@/lib/shop-store";
import { OrderStatusBadge } from "./order-status";

export function OrdersView() {
  const hydrated = useShopHydrated();
  const orders = useShopStore((s) => s.orders);

  const { active, archived } = useMemo(() => {
    const sorted = [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return {
      active: sorted.filter((o) => !isArchivedOrder(o)),
      archived: sorted.filter(isArchivedOrder),
    };
  }, [orders]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 lg:px-8">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold tracking-[0.18em] text-ink-muted uppercase">Konto demonstracyjne</span>
        <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">Zamówienia</h1>
      </div>

      {!hydrated ? (
        <div className="mt-8 flex flex-col gap-3" aria-busy="true" aria-label="Wczytywanie zamówień…">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-card bg-surface-soft" />
          ))}
        </div>
      ) : (
        <>
          <section aria-labelledby="active-orders" className="mt-8 sm:mt-10">
            <SectionHeader as="h2" title={<span id="active-orders">Twoje zamówienia</span>} />
            {active.length > 0 ? (
              <ul className="mt-5 flex flex-col gap-3">
                {active.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </ul>
            ) : (
              <div className="mt-5 flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface-soft px-6 py-12 text-center">
                <PackageOpen aria-hidden="true" className="size-8 text-ink-muted" strokeWidth={1.5} />
                <p className="font-serif text-2xl font-semibold">Brak aktywnych zamówień</p>
                <p className="max-w-sm text-sm text-ink-muted">
                  Wybierz zwierzę lub akcesoria — nowe zamówienie pojawi się tutaj od razu po płatności.
                </p>
                <Link href="/" className={buttonClasses({ variant: "primary", className: "mt-2" })}>
                  Przeglądaj sklep
                </Link>
              </div>
            )}
          </section>

          {archived.length > 0 && (
            <section aria-labelledby="archived-orders" className="mt-12">
              <SectionHeader as="h2" title={<span id="archived-orders">Archiwalne</span>} />
              <ul className="mt-5 flex flex-col gap-3">
                {archived.map((order) => (
                  <OrderRow key={order.id} order={order} muted />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function OrderRow({ order, muted = false }: { order: Order; muted?: boolean }) {
  const units = order.lines.reduce((sum, l) => sum + l.quantity, 0);
  const preview = order.lines.slice(0, 3);
  const extra = order.lines.length - preview.length;

  return (
    <li>
      <Link
        href={`/zamowienia/${order.id}`}
        className={
          "group flex items-center gap-4 rounded-card border border-line p-4 transition-[box-shadow,border-color] duration-150 hover:border-ink-muted/30 hover:shadow-lg sm:gap-5 sm:p-5 " +
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal " +
          (muted ? "bg-surface-soft" : "bg-surface shadow-card")
        }
      >
        <div className="hidden shrink-0 -space-x-4 sm:flex" aria-hidden="true">
          {preview.map((line) => (
            <div
              key={line.itemId}
              className="relative aspect-square w-14 overflow-hidden rounded-xl border-2 border-surface bg-surface-soft"
            >
              <CatalogImage image={line.image} sizes="56px" />
            </div>
          ))}
          {extra > 0 && (
            <div className="flex aspect-square w-14 items-center justify-center rounded-xl border-2 border-surface bg-charcoal text-xs font-semibold text-white">
              +{extra}
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-serif text-2xl leading-none font-semibold">#{order.id}</span>
            <OrderStatusBadge status={order.status} size="sm" />
          </div>
          <p className="text-xs text-ink-muted sm:text-sm">
            {formatDate(order.createdAt)} · {DELIVERY_METHODS[order.delivery.method].label} · {units}{" "}
            {pluralPl(units, "produkt", "produkty", "produktów")}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm font-semibold tabular-nums sm:text-base">{formatPrice(orderTotal(order))}</span>
          <ChevronRight aria-hidden="true" className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5" />
        </div>
      </Link>
    </li>
  );
}
