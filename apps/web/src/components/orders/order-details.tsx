"use client";

import { buttonClasses, cn, MockQrCode, PriceSummary, type PriceSummaryRow } from "@zoolander/ui";
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  MapPin,
  SearchX,
  User,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { CatalogImage } from "@/components/catalog/catalog-image";
import {
  DELIVERY_METHODS,
  PAYMENT_METHOD_LABELS,
  getPickupLocation,
  isArchivedOrder,
  orderSubtotal,
  orderTotal,
  type Order,
} from "@/data/mockData";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { useShopHydrated, useShopStore } from "@/lib/shop-store";
import { estimateLabel, orderProgress, OrderStatusBadge } from "./order-status";

interface OrderDetailsProps {
  id: string;
  /** Shows the "payment accepted" banner right after checkout. */
  justPlaced?: boolean;
}

export function OrderDetails({ id, justPlaced = false }: OrderDetailsProps) {
  const hydrated = useShopHydrated();
  const order = useShopStore((s) => s.orders.find((o) => o.id === id));

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 lg:px-8" aria-busy="true" aria-label="Wczytywanie zamówienia…">
        <div className="h-11 w-64 animate-pulse rounded-xl bg-surface-soft" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="h-96 animate-pulse rounded-card bg-surface-soft" />
          <div className="h-96 animate-pulse rounded-card bg-charcoal/90" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-20 text-center sm:py-28">
        <SearchX aria-hidden="true" className="size-10 text-ink-muted" strokeWidth={1.5} />
        <h1 className="font-serif text-4xl font-semibold">Nie znaleziono zamówienia #{id}</h1>
        <p className="text-sm text-ink-muted">
          Zamówienie mogło zostać usunięte po zresetowaniu wersji demonstracyjnej.
        </p>
        <Link href="/zamowienia" className={buttonClasses({ variant: "primary", size: "lg", className: "mt-2" })}>
          Wszystkie zamówienia
        </Link>
      </div>
    );
  }

  return <OrderSummary order={order} justPlaced={justPlaced} />;
}

function OrderSummary({ order, justPlaced }: { order: Order; justPlaced: boolean }) {
  const method = DELIVERY_METHODS[order.delivery.method];
  const location = order.delivery.locationId ? getPickupLocation(order.delivery.locationId) : undefined;
  const archived = isArchivedOrder(order);
  const progress = orderProgress(order.delivery.method, order.status);
  const units = order.lines.reduce((sum, l) => sum + l.quantity, 0);

  const rows: PriceSummaryRow[] = [
    { id: "items", label: `Produkty (${units} szt.)`, value: formatPrice(orderSubtotal(order)) },
  ];
  if (order.discountGrosze > 0) {
    rows.push({
      id: "promo",
      label: order.promoCode ? `Rabat ${order.promoCode}` : "Rabat",
      value: formatPrice(-order.discountGrosze),
      tone: "positive",
    });
  }
  rows.push({
    id: "delivery",
    label: `Dostawa · ${method.label}`,
    value: order.deliveryGrosze === 0 ? "Gratis" : formatPrice(order.deliveryGrosze),
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 lg:px-8">
      <Link href="/zamowienia" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Wszystkie zamówienia
      </Link>

      {justPlaced && (
        <div role="status" className="mt-5 flex items-start gap-3 rounded-card border border-locker/30 bg-locker/[0.07] p-4 sm:p-5">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-green-700" />
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold text-ink">Płatność przyjęta — dziękujemy za zamówienie!</p>
            <p className="text-sm text-ink-muted">
              Zamówienie trafiło do realizacji. Poniżej znajdziesz jego szczegóły i kod QR do odbioru.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.18em] text-ink-muted uppercase">Podsumowanie zamówienia</span>
          <h1 className="font-serif text-4xl leading-none font-semibold tracking-tight sm:text-5xl">Zamówienie #{order.id}</h1>
        </div>
        <div className="self-start sm:self-auto">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Progress */}
      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Postęp zamówienia">
        {progress.steps.map((step, i) => {
          const done = i < progress.current || (i === progress.current && archived);
          const current = i === progress.current && !archived;
          return (
            <li key={step} className="flex flex-col gap-2" aria-current={current ? "step" : undefined}>
              <span
                className={cn(
                  "h-1.5 rounded-full",
                  done ? "bg-charcoal" : current ? "bg-amber-400" : "bg-line",
                )}
              />
              <span
                className={cn(
                  "flex items-center gap-1 text-[0.6875rem] leading-tight sm:text-xs",
                  done || current ? "font-semibold text-ink" : "text-ink-muted",
                )}
              >
                {done && <Check aria-hidden="true" className="hidden size-3 shrink-0 sm:block" strokeWidth={3} />}
                {step}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* On small screens the pickup code comes first — it is what you show at the locker. */}
          <div className="lg:hidden">
            <QrCard order={order} archived={archived} />
          </div>
          <dl className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            <InfoCell icon={<CalendarDays />} label="Data zamówienia" value={formatDateTime(order.createdAt)} />
            <InfoCell
              icon={<CalendarClock />}
              label={estimateLabel(order.delivery.method, order.status)}
              value={formatDate(order.estimatedAt)}
            />
            <InfoCell
              icon={order.delivery.method === "zwierzakomat" ? <Warehouse /> : <MapPin />}
              label={order.delivery.method === "dostawa-do-mieszkania" ? "Adres dostawy" : "Miejsce odbioru"}
              value={
                <>
                  {order.delivery.address}
                  <span className="block text-xs font-normal text-ink-muted">
                    {method.label}
                    {order.delivery.lockerNumber ? ` · Boks #${order.delivery.lockerNumber}` : ""}
                    {location ? ` · ${location.description}` : ""}
                  </span>
                </>
              }
            />
            <InfoCell
              icon={<CreditCard />}
              label="Płatność"
              value={
                <>
                  {PAYMENT_METHOD_LABELS[order.payment]}
                  <span className="block text-xs font-normal text-ink-muted">Opłacono · {formatPrice(orderTotal(order))}</span>
                </>
              }
            />
            <InfoCell
              icon={<User />}
              label="Odbiorca"
              value={order.customer.fullName}
              className="sm:col-span-2"
            />
          </dl>

          <section aria-labelledby="order-items" className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-6">
            <h2 id="order-items" className="font-serif text-2xl font-semibold">
              Zamówione produkty
            </h2>
            <ul className="mt-3 flex flex-col divide-y divide-line">
              {order.lines.map((line) => (
                <li key={line.itemId} className="flex items-center gap-3 py-3.5 sm:gap-4">
                  <div className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-lg bg-surface-soft sm:w-20">
                    <CatalogImage image={line.image} sizes="80px" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold sm:text-base">{line.name}</span>
                    <span className="text-xs text-ink-muted sm:text-sm">
                      {line.variant ? `${line.variant} · ` : ""}
                      {line.quantity} × {formatPrice(line.unitPriceGrosze)}
                    </span>
                  </div>
                  <span className="text-sm font-semibold tabular-nums sm:text-base">
                    {formatPrice(line.unitPriceGrosze * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="hidden lg:block">
            <QrCard order={order} archived={archived} />
          </div>
          <PriceSummary title="Płatność" titleAs="h2" rows={rows} totalLabel="Razem" totalValue={formatPrice(orderTotal(order))} />
        </div>
      </div>
    </div>
  );
}

function InfoCell({
  icon,
  label,
  value,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3 bg-surface p-4", className)}>
      <span aria-hidden="true" className="mt-0.5 flex text-ink-muted [&_svg]:size-4">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase">{label}</dt>
        <dd className="text-sm font-semibold text-ink">{value}</dd>
      </div>
    </div>
  );
}

function QrCard({ order, archived }: { order: Order; archived: boolean }) {
  const titleId = useId();
  const instruction =
    order.delivery.method === "zwierzakomat"
      ? "Zeskanuj kod QR przy Zwierzakomacie, aby otworzyć skrytkę"
      : order.delivery.method === "odbior-w-sklepie"
        ? "Pokaż kod QR w salonie przy Koszykowej, aby odebrać zamówienie"
        : "Pokaż kod QR kurierowi przy odbiorze przesyłki";
  const pickupCode = `ZL-${order.id}${order.delivery.lockerNumber ? `-${order.delivery.lockerNumber}` : ""}`;

  return (
    <section
      aria-labelledby={titleId}
      className="relative overflow-hidden rounded-card border border-charcoal-line bg-charcoal p-5 text-white sm:p-6"
    >
      <div aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-led/70 to-transparent" />
      <div className="flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-[0.6875rem] font-semibold tracking-[0.16em] text-led uppercase">
          Kod odbioru
        </h2>
        {order.delivery.lockerNumber && (
          <span className="rounded-full border border-charcoal-line bg-charcoal-hover px-2.5 py-1 text-xs font-semibold">
            Boks #{order.delivery.lockerNumber}
          </span>
        )}
      </div>

      <div className={cn("relative mx-auto mt-4 w-full max-w-[15rem] rounded-2xl bg-white p-3 text-charcoal", archived && "opacity-40")}>
        <MockQrCode value={`zoolander-${order.id}-${order.createdAt}`} label={`Kod QR zamówienia #${order.id} (makieta)`} />
        {archived && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="rotate-[-8deg] rounded-md border-2 border-charcoal bg-white px-3 py-1 text-sm font-bold tracking-widest uppercase">
              Wykorzystany
            </span>
          </span>
        )}
      </div>

      <p className="mt-4 text-center font-serif text-xl leading-snug font-semibold text-balance">{instruction}</p>
      <p className="mt-2 text-center font-mono text-xs tracking-[0.2em] text-white/60">{pickupCode}</p>
      <p className="mt-4 text-center text-[0.6875rem] text-white/60">
        {archived
          ? "Zamówienie zostało zrealizowane — kod jest już nieaktywny."
          : "Kod aktywuje się, gdy zamówienie będzie gotowe do odbioru. Kod demonstracyjny — nie otwiera prawdziwej skrytki."}
      </p>
    </section>
  );
}
