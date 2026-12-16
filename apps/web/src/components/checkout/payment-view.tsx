"use client";

import { Button, buttonClasses, Input, RadioOptionCard } from "@zoolander/ui";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  Smartphone,
  Store,
  Truck,
  Wallet,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CatalogImage } from "@/components/catalog/catalog-image";
import {
  DELIVERY_METHODS,
  PAYMENT_METHOD_LABELS,
  getPickupLocation,
  type DeliveryMethodId,
  type PaymentMethodId,
} from "@/data/mockData";
import {
  computeTotals,
  deliveryAddress,
  resolveLines,
  validateCustomer,
  zwierzakomatBlockers,
} from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import { useShopHydrated, useShopStore } from "@/lib/shop-store";
import { CheckoutShell, CheckoutSkeleton, EmptyCart } from "./checkout-shell";
import { TotalsSummary } from "./totals-summary";

const PROCESSING_MS = 1900;

const PAYMENT_OPTIONS: { id: PaymentMethodId; icon: ReactNode; description: string }[] = [
  { id: "blik", icon: <Smartphone />, description: "Kod 6-cyfrowy z aplikacji bankowej" },
  { id: "karta", icon: <CreditCard />, description: "Visa, Mastercard" },
  { id: "przelew", icon: <Building2 />, description: "Szybki przelew z Twojego banku" },
  { id: "portfel", icon: <Wallet />, description: "Apple Pay, Google Pay" },
];

const DELIVERY_ICONS: Record<DeliveryMethodId, ReactNode> = {
  zwierzakomat: <Warehouse aria-hidden="true" className="size-5" />,
  "odbior-w-sklepie": <Store aria-hidden="true" className="size-5" />,
  "dostawa-do-mieszkania": <Truck aria-hidden="true" className="size-5" />,
};

/** "123456" → "123 456". */
const formatBlik = (digits: string) => (digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits);

export function PaymentView() {
  const router = useRouter();
  const hydrated = useShopHydrated();
  const lines = useShopStore((s) => s.lines);
  const promoCode = useShopStore((s) => s.promoCode);
  const customer = useShopStore((s) => s.customer);
  const deliveryMethod = useShopStore((s) => s.deliveryMethod);
  const pickupLocationId = useShopStore((s) => s.pickupLocationId);
  const paymentMethod = useShopStore((s) => s.paymentMethod);
  const setPaymentMethod = useShopStore((s) => s.setPaymentMethod);

  const [blikDigits, setBlikDigits] = useState("");
  const [blikError, setBlikError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const resolved = useMemo(() => resolveLines(lines), [lines]);
  const totals = useMemo(() => computeTotals(lines, promoCode, deliveryMethod), [lines, promoCode, deliveryMethod]);
  const customerValid = Object.keys(validateCustomer(customer)).length === 0;
  const deliveryValid = !(deliveryMethod === "zwierzakomat" && zwierzakomatBlockers(lines).length > 0);

  // Simulated payment: after a short delay create the order and open its summary.
  useEffect(() => {
    if (!processing) return;
    const id = window.setTimeout(() => {
      const order = useShopStore.getState().placeOrder();
      if (order) router.push(`/zamowienia/${order.id}?nowe=1`);
      else setProcessing(false);
    }, PROCESSING_MS);
    return () => window.clearTimeout(id);
  }, [processing, router]);

  if (!hydrated) return <CheckoutSkeleton step={2} />;
  if (resolved.length === 0 && !processing) return <EmptyCart />;

  const pay = () => {
    if (!customerValid || !deliveryValid) return;
    if (paymentMethod === "blik" && blikDigits.length !== 6) {
      setBlikError("Wpisz 6-cyfrowy kod Blik.");
      document.getElementById("blik-code")?.focus();
      return;
    }
    setProcessing(true);
  };

  const location = getPickupLocation(pickupLocationId);
  const method = DELIVERY_METHODS[deliveryMethod];

  return (
    <>
      <CheckoutShell
        step={2}
        title="Płatność"
        description="Wybierz metodę płatności i potwierdź zamówienie."
        aside={
          <TotalsSummary totals={totals}>
            <Button
              size="lg"
              fullWidth
              onClick={pay}
              loading={processing}
              disabled={!customerValid || !deliveryValid}
              leadingIcon={<Lock aria-hidden="true" className="size-4" />}
            >
              Zapłać {formatPrice(totals.total)}
            </Button>
            <Link href="/koszyk/dostawa" className={buttonClasses({ variant: "secondary", size: "md", fullWidth: true })}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Wróć do dostawy
            </Link>
          </TotalsSummary>
        }
      >
        {(!customerValid || !deliveryValid) && (
          <div role="alert" className="flex items-start gap-3 rounded-card border border-danger/25 bg-danger/[0.04] p-4 text-sm">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
            <p>
              {!customerValid ? "Uzupełnij dane odbiorcy" : "Wybrana metoda dostawy jest niedostępna dla tego zamówienia"}, zanim
              przejdziesz do płatności.{" "}
              <Link href="/koszyk/dostawa" className="font-semibold underline underline-offset-4">
                Wróć do dostawy
              </Link>
            </p>
          </div>
        )}

        {/* Payment methods ---------------------------------------------- */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-serif text-2xl font-semibold">Metoda płatności</legend>
          {PAYMENT_OPTIONS.map((option) => (
            <RadioOptionCard<PaymentMethodId>
              key={option.id}
              name="payment-method"
              value={option.id}
              checked={paymentMethod === option.id}
              onChange={(id) => {
                setPaymentMethod(id);
                setBlikError(null);
              }}
              icon={option.icon}
              title={PAYMENT_METHOD_LABELS[option.id]}
              description={option.description}
            >
              {option.id === "blik" && (
                <Input
                  id="blik-code"
                  label="Kod Blik"
                  value={formatBlik(blikDigits)}
                  onChange={(e) => {
                    setBlikDigits(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setBlikError(null);
                  }}
                  placeholder="000 000"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={7}
                  inputSize="lg"
                  error={blikError}
                  hint="Kod znajdziesz w aplikacji banku. W wersji demo zadziała dowolne 6 cyfr."
                  containerClassName="max-w-xs"
                  className="text-center font-semibold tracking-[0.35em] tabular-nums placeholder:tracking-[0.35em]"
                />
              )}
              {option.id === "karta" && (
                <div className="flex items-center gap-3 rounded-xl bg-surface-soft p-3 text-sm">
                  <span className="flex h-8 w-12 items-center justify-center rounded-md bg-charcoal text-[0.625rem] font-bold tracking-wider text-white">
                    VISA
                  </span>
                  <span className="flex flex-col">
                    <span className="font-medium tabular-nums">•••• •••• •••• 4242</span>
                    <span className="text-xs text-ink-muted">Karta demonstracyjna · ważna do 12/29</span>
                  </span>
                </div>
              )}
              {option.id === "przelew" && (
                <p className="text-sm text-ink-muted">
                  Po kliknięciu „Zapłać” w prawdziwym sklepie nastąpiłoby przekierowanie do banku. W wersji demo
                  płatność zostanie zasymulowana.
                </p>
              )}
              {option.id === "portfel" && (
                <p className="text-sm text-ink-muted">
                  Potwierdź płatność w portfelu na telefonie — w wersji demo potwierdzenie jest symulowane.
                </p>
              )}
            </RadioOptionCard>
          ))}
        </fieldset>

        {/* Recap ----------------------------------------------------------- */}
        <section aria-labelledby="recap-title" className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="recap-title" className="font-serif text-2xl font-semibold">
              Twoje zamówienie
            </h2>
            <Link href="/koszyk/dostawa" className="text-sm font-semibold underline-offset-4 hover:underline">
              Zmień
            </Link>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-surface-soft p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-charcoal text-white">
              {DELIVERY_ICONS[deliveryMethod]}
            </span>
            <div className="flex min-w-0 flex-col text-sm">
              <span className="font-semibold">
                {method.label}
                {deliveryMethod === "zwierzakomat" && location ? ` · ${location.description}` : ""}
              </span>
              <span className="text-ink-muted">{deliveryAddress(deliveryMethod, customer, pickupLocationId)}</span>
              <span className="text-ink-muted">Odbiorca: {customer.fullName}</span>
            </div>
          </div>
          <ul className="mt-4 flex flex-col divide-y divide-line">
            {resolved.map((line) => (
              <li key={line.itemId} className="flex items-center gap-3 py-3">
                <div className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-surface-soft">
                  <CatalogImage image={line.item.image} sizes="56px" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{line.item.name}</span>
                  <span className="text-xs text-ink-muted">
                    {line.quantity} × {formatPrice(line.unitPriceGrosze)}
                  </span>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatPrice(line.totalGrosze)}</span>
              </li>
            ))}
          </ul>
        </section>
      </CheckoutShell>

      {processing && <ProcessingOverlay methodLabel={PAYMENT_METHOD_LABELS[paymentMethod]} amount={formatPrice(totals.total)} />}
    </>
  );
}

function ProcessingOverlay({ methodLabel, amount }: { methodLabel: string; amount: string }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div
        role="status"
        aria-live="assertive"
        className="flex w-full max-w-sm flex-col items-center gap-4 rounded-card border border-charcoal-line bg-charcoal p-8 text-center text-white shadow-2xl"
      >
        <span aria-hidden="true" className="size-10 animate-spin rounded-full border-2 border-white/20 border-t-led" />
        <div className="flex flex-col gap-1">
          <p className="font-serif text-2xl font-semibold">Przetwarzanie płatności…</p>
          <p className="text-sm text-white/65">
            {methodLabel} · {amount}
          </p>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full origin-left animate-progress-fill rounded-full bg-locker" />
        </div>
        <p className="text-xs text-white/60">Rezerwujemy boks i potwierdzamy płatność. Nie zamykaj tej strony.</p>
      </div>
    </div>
  );
}
